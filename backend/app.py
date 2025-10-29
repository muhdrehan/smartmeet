# backend/app.py
import os
import sqlite3
import json
import tempfile
from flask import Flask, request, jsonify
from flask_cors import CORS
from pydub import AudioSegment
from vosk import Model, KaldiRecognizer
import subprocess
import wave
import dateparser
import re
import smtplib
from email.message import EmailMessage

# ------------- CONFIG -------------
VOSK_MODEL_PATH = "models/vosk-en" 
DB_PATH = "data.db"
SMTP_HOST = "smtp.gmail.com"
SMTP_PORT = 587
SMTP_USER = "your.email@gmail.com"     
SMTP_PASSWORD = "your-app-password"    
# ------------- END CONFIG -------------

app = Flask(__name__)
CORS(app)

# Init or connect DB
def init_db():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            text TEXT,
            assignee TEXT,
            assignee_email TEXT,
            department TEXT,
            deadline TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()

init_db()

# Load Vosk
if not os.path.exists(VOSK_MODEL_PATH):
    raise Exception(f"Vosk model not found at {VOSK_MODEL_PATH}. Download and extract it there.")
model = Model(VOSK_MODEL_PATH)

def transcribe_audio(filepath):
    # Convert to WAV 16k mono if necessary
    sound = AudioSegment.from_file(filepath)
    sound = sound.set_frame_rate(16000).set_channels(1)
    tmpwav = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
    sound.export(tmpwav.name, format="wav")
    wf = wave.open(tmpwav.name, "rb")
    rec = KaldiRecognizer(model, wf.getframerate())
    results = []
    while True:
        data = wf.readframes(4000)
        if len(data) == 0:
            break
        if rec.AcceptWaveform(data):
            results.append(json.loads(rec.Result()) )
    results.append(json.loads(rec.FinalResult()))
    # combine text
    text = " ".join([r.get("text","") for r in results])
    return text

# Basic action-item extraction (rule-based)
ACTION_KEYWORDS = [
    "please", "action", "task", "assign", "will", "should", "do", "follow up", "follow-up", "followup", "deadline", "by", "until"
]

def extract_sentences(text):
    # naive split by punctuation
    sentences = re.split(r'(?<=[.!?])\s+', text)
    return [s.strip() for s in sentences if s.strip()]

def detect_deadline(sentence):
    # uses dateparser to find relative dates like "by Friday" or "next week"
    parsed = dateparser.search.search_dates(sentence)
    if parsed:
        # return first candidate date in ISO (simplified)
        return parsed[0][1].isoformat()
    return None

def find_person_in_sentence(sentence, participants):
    # participants: list of dicts with 'name' and 'email' and 'department'
    lowered = sentence.lower()
    for p in participants:
        if p['name'].lower() in lowered:
            return p
        # also match by first name only
        first = p['name'].split()[0].lower()
        if first in lowered:
            return p
    return None

def extract_action_items(transcript, participants):
    sentences = extract_sentences(transcript)
    tasks = []
    for s in sentences:
        s_lower = s.lower()
        if any(k in s_lower for k in ACTION_KEYWORDS):
            # identify person
            person = find_person_in_sentence(s, participants)
            deadline = detect_deadline(s)
            if person:
                assignee = person['name']
                assignee_email = person.get('email','')
                dept = person.get('department','')
            else:
                # fallback: assign to department keyword matching in sentence
                assignee = None
                assignee_email = ''
                dept = None
                for p in participants:
                    if p.get('department') and p['department'].lower() in s_lower:
                        dept = p['department']
                        break
            tasks.append({
                'text': s,
                'assignee': assignee,
                'assignee_email': assignee_email,
                'department': dept,
                'deadline': deadline
            })
    return tasks

def save_task(task):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO tasks (text, assignee, assignee_email, department, deadline)
        VALUES (?, ?, ?, ?, ?)
    """, (task['text'], task.get('assignee'), task.get('assignee_email'), task.get('department'), task.get('deadline')))
    conn.commit()
    conn.close()

def send_email(to_email, subject, body, cc=None):
    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = SMTP_USER
    msg['To'] = to_email
    if cc:
        msg['Cc'] = cc
    msg.set_content(body)
    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as s:
        s.starttls()
        s.login(SMTP_USER ,SMTP_PASSWORD )
        s.send_message(msg)

@app.route("/transcribe", methods=["POST"])
def transcribe_endpoint():
    """
    Expects:
      - form part 'audio' file (mp3/wav)
      - form field 'participants' JSON string: [{"name":"Rehan","email":"r@example.com","department":"Dev"} ...]
    """
    if 'audio' not in request.files:
        return jsonify({"error":"audio file required"}), 400
    audio = request.files['audio']
    participants_json = request.form.get('participants','[]')
    participants = json.loads(participants_json)

    tmp_path = tempfile.NamedTemporaryFile(suffix=os.path.splitext(audio.filename)[1], delete=False).name
    audio.save(tmp_path)

    transcript = transcribe_audio(tmp_path)
    tasks = extract_action_items(transcript, participants)
    # Save tasks and optionally send emails now or wait for confirmation
    for t in tasks:
        save_task(t)
        # send email if assignee_email is present
        if t.get('assignee_email'):
            subject = "New action item assigned from meeting"
            body = f"Task: {t['text']}\nDeadline: {t.get('deadline')}\nAssigned to: {t.get('assignee')}\nDepartment: {t.get('department')}"
            try:
                send_email(t['assignee_email'], subject, body)
            except Exception as e:
                print("Email send failed:", e)

    return jsonify({"transcript": transcript, "tasks": tasks})

if __name__ == "__main__":
    app.run(port=5000, debug=True)
