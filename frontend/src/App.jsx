import { useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  ClipboardCheck,
  BarChart3,
  Settings,
  Upload,
  Users,
  Brain,
  CheckCircle2,
  Mail,
  Info,
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState("meetings");
  const [file, setFile] = useState(null);
  const [participants, setParticipants] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [actionItems, setActionItems] = useState([]);
  const [error, setError] = useState("");

  const handleUpload = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const allowedTypes = ["audio/", "video/"];
      const isValidType = allowedTypes.some((type) =>
        selectedFile.type.startsWith(type)
      );
      if (!isValidType) {
        setError("Please upload a valid audio or video file.");
        setFile(null);
        return;
      }
      setError("");
      setFile(selectedFile);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) return setError("Please select a file before analyzing.");
    if (!participants.trim()) return setError("Please add participants.");
    setError("");
    setAnalyzing(true);
    setActionItems([]);

    setTimeout(() => {
      setAnalyzing(false);
      setActionItems([
        {
          task: "Prepare project timeline for next sprint",
          owner: "Rehan (Engineering)",
          deadline: "Nov 5, 2025",
        },
        {
          task: "Design marketing strategy presentation",
          owner: "Sara (Marketing)",
          deadline: "Nov 8, 2025",
        },
        {
          task: "Review technical documentation updates",
          owner: "Ali (Product)",
          deadline: "Nov 10, 2025",
        },
      ]);
    }, 2000);
  };

  const navItems = [
    { id: "meetings", label: "Meetings", icon: CalendarDays },
    { id: "actions", label: "Action Items", icon: ClipboardCheck },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-400 text-gray-900">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -200, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="w-64 bg-white/80 backdrop-blur-xl shadow-2xl p-6 flex flex-col"
      >
        <h1 className="text-2xl font-extrabold bg-gradient-to-r from-indigo-600 to-pink-600 bg-clip-text text-transparent mb-10">
          SmartMeet AI
        </h1>
        <nav className="flex flex-col gap-3">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-3 px-4 py-2 rounded-xl font-semibold transition ${
                activeTab === id
                  ? "bg-gradient-to-r from-indigo-600 to-pink-600 text-white shadow-lg"
                  : "text-gray-700 hover:bg-indigo-50"
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </nav>
        <div className="mt-auto text-xs text-gray-400 text-center pt-10">
          © 2025 SmartMeet AI
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-auto">
        {/* Meetings Page */}
        {activeTab === "meetings" && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-white mb-6">
              Upload Meeting Recording
            </h2>
            <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-xl p-8 max-w-3xl">
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Upload */}
                <motion.label
                  whileHover={{ scale: 1.02 }}
                  htmlFor="file-upload"
                  className="cursor-pointer flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-pink-50 hover:from-indigo-100 hover:to-pink-100 border-2 border-dashed border-indigo-300 rounded-2xl w-full p-8 transition"
                >
                  <Upload className="w-12 h-12 text-indigo-600" />
                  <span className="mt-3 text-indigo-700 font-semibold">
                    {file ? file.name : "Click to select an audio or video file"}
                  </span>
                  <input
                    id="file-upload"
                    type="file"
                    accept="audio/*,video/*"
                    className="hidden"
                    onChange={handleUpload}
                  />
                </motion.label>

                {error && (
                  <div className="flex items-center gap-2 text-red-600 font-semibold text-sm">
                    <Info className="w-4 h-4" /> {error}
                  </div>
                )}

                {/* Participants */}
                <div>
                  <label className="block text-gray-800 font-semibold mb-2">
                    <Users className="inline w-5 h-5 mr-1" />
                    Participants (name, email, department)
                  </label>
                  <textarea
                    rows="3"
                    value={participants}
                    onChange={(e) => setParticipants(e.target.value)}
                    placeholder="Rehan, rehan@example.com, Engineering"
                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                  />
                </div>

                {/* Submit Button */}
                <div className="text-center">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={analyzing}
                    className={`px-8 py-3 rounded-xl font-bold text-white shadow-xl bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-700 hover:to-pink-700 transition ${
                      analyzing ? "opacity-75 cursor-wait" : ""
                    }`}
                  >
                    {analyzing ? "Analyzing..." : "Upload & Analyze"}
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        )}

        {/* Action Items Page */}
        {activeTab === "actions" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-white mb-6">
              AI-Generated Action Items
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {actionItems.length > 0 ? (
                actionItems.map((item, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.03 }}
                    className="bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-indigo-100 shadow-lg"
                  >
                    <h3 className="text-xl font-semibold text-gray-800">
                      {item.task}
                    </h3>
                    <div className="flex justify-between mt-3 text-sm text-gray-600">
                      <span>
                        <Mail className="inline w-4 h-4 mr-1 text-indigo-500" />
                        {item.owner}
                      </span>
                      <span className="text-indigo-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Deadline: {item.deadline}
                      </span>
                    </div>
                  </motion.div>
                ))
              ) : (
                <p className="text-white text-lg">
                  No action items yet. Please analyze a meeting first.
                </p>
              )}
            </div>
          </motion.div>
        )}

        {/* Analytics Page */}
        {activeTab === "analytics" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-white mb-6">
              Analytics Dashboard
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white/90 rounded-2xl p-6 text-center shadow-xl">
                <p className="text-3xl font-bold text-indigo-600">92%</p>
                <p className="text-gray-700">Task Completion Rate</p>
              </div>
              <div className="bg-white/90 rounded-2xl p-6 text-center shadow-xl">
                <p className="text-3xl font-bold text-pink-600">3</p>
                <p className="text-gray-700">Departments Engaged</p>
              </div>
              <div className="bg-white/90 rounded-2xl p-6 text-center shadow-xl">
                <p className="text-3xl font-bold text-purple-600">7</p>
                <p className="text-gray-700">Meetings Analyzed</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Settings Page */}
        {activeTab === "settings" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl font-bold text-white mb-6">
              Application Settings
            </h2>
            <div className="bg-white/90 rounded-2xl p-6 max-w-xl shadow-xl">
              <p className="text-gray-700 mb-3">
                Manage your account, integrations, and notification settings.
              </p>
              <button className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-pink-600 text-white rounded-lg font-semibold hover:scale-105 transition">
                Manage Integrations
              </button>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
