import { useState, useEffect } from "react";
import { ChevronDown, Clock, CheckCircle } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function StudentFeedback() {
  const { open } = useSidebar();

  const [type,      setType]      = useState("");
  const [message,   setMessage]   = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [history,   setHistory]   = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [errors,    setErrors]    = useState({});
  const [success,   setSuccess]   = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      const res = await api.get("student/feedback/history");
      setHistory(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch feedback history", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const validate = () => {
    const e = {};
    if (!type)            e.type    = "Please select a type";
    if (!message.trim())  e.message = "Please enter your message";
    else if (message.trim().length < 10) e.message = "Message must be at least 10 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      setSubmitting(true);
      await api.post("student/feedback", { type, message });
      setSuccess(true);
      setType("");
      setMessage("");
      setErrors({});
      fetchHistory(); // refresh history
      setTimeout(() => setSuccess(false), 4000);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

  const typeStyles = {
    Complaint:  "bg-red-100 text-red-700",
    Suggestion: "bg-green-100 text-green-700",
    Feedback:   "bg-blue-100 text-blue-700",
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Feedback & Complaints</h1>
            <p className="text-sm text-gray-500">Submit concerns or suggestions to the administration</p>
          </div>
        </div>
      </header>

      <main className={`pt-24 px-6 pb-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="max-w-4xl space-y-6">

          {/* SUBMIT FORM */}
          <div className="bg-white border rounded-xl shadow-sm p-8">
            <h2 className="text-sm font-semibold tracking-wide text-gray-900 uppercase mb-1">
              Submit Feedback / Complaint Form
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              Please provide detailed information to help us address your query.
            </p>

            {/* SUCCESS BANNER */}
            {success && (
              <div className="mb-5 flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-green-700 text-sm">
                <CheckCircle size={16} className="flex-shrink-0" />
                Feedback submitted successfully! We'll review it shortly.
              </div>
            )}

            {/* TYPE */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
              <div className="relative">
                <select
                  value={type}
                  onChange={(e) => { setType(e.target.value); setErrors({ ...errors, type: "" }); }}
                  className={`w-full border rounded-lg px-4 py-3 pr-10 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300 ${errors.type ? "border-red-400" : "border-gray-200"}`}
                >
                  <option value="">Select type...</option>
                  <option value="Feedback">Feedback</option>
                  <option value="Suggestion">Suggestion</option>
                  <option value="Complaint">Complaint</option>
                </select>
                <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
            </div>

            {/* MESSAGE */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Message *</label>
              <textarea
                rows={5}
                placeholder="Write your detailed feedback here..."
                value={message}
                onChange={(e) => { setMessage(e.target.value); setErrors({ ...errors, message: "" }); }}
                className={`w-full border rounded-lg px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-300 ${errors.message ? "border-red-400" : "border-gray-200"}`}
              />
              <div className="flex justify-between mt-1">
                {errors.message
                  ? <p className="text-red-500 text-xs">{errors.message}</p>
                  : <span />
                }
                <span className="text-xs text-gray-400">{message.length} chars</span>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </div>

          {/* HISTORY */}
          <div className="bg-white border rounded-xl shadow-sm">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">My Submission History</h2>
              <span className="text-xs text-gray-400">{history.length} submission{history.length !== 1 ? "s" : ""}</span>
            </div>

            {loadingHistory ? (
              <div className="p-6 space-y-3">
                {[...Array(2)].map((_, i) => <div key={i} className="h-16 bg-gray-50 rounded-lg animate-pulse" />)}
              </div>
            ) : history.length === 0 ? (
              <div className="px-6 py-12 text-center text-gray-400 text-sm">
                No submissions yet. Submit your first feedback above.
              </div>
            ) : (
              <div className="divide-y">
                {history.map((f) => (
                  <div key={f.feedbackId} className="px-6 py-4 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${typeStyles[f.type] || "bg-gray-100 text-gray-600"}`}>
                          {f.type}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${f.readStatus === "Read" ? "bg-gray-100 text-gray-500" : "bg-amber-100 text-amber-600"}`}>
                          {f.readStatus}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 line-clamp-2">{f.message}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 flex-shrink-0">
                      <Clock size={12} />
                      {formatDate(f.submittedAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}