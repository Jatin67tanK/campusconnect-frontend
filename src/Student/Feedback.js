import { useState, useEffect } from "react";
import { ChevronDown, Clock, CheckCircle, MessageSquare } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

const typeStyles = {
  Complaint:  { badge: "bg-rose-50 text-rose-500 border-rose-200",     dot: "bg-rose-500"    },
  Suggestion: { badge: "bg-emerald-50 text-emerald-600 border-emerald-200", dot: "bg-emerald-500" },
  Feedback:   { badge: "bg-indigo-50 text-indigo-600 border-indigo-200",  dot: "bg-indigo-500"  },
};

const readStyles = {
  Read:   "bg-gray-100 text-gray-500 border-gray-200",
  Unread: "bg-amber-50 text-amber-600 border-amber-200",
};

export default function StudentFeedback() {
  const { open } = useSidebar();

  const [type,           setType]           = useState("");
  const [message,        setMessage]        = useState("");
  const [submitting,     setSubmitting]     = useState(false);
  const [history,        setHistory]        = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [errors,         setErrors]         = useState({});
  const [success,        setSuccess]        = useState(false);

  useEffect(() => { fetchHistory(); }, []);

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
    if (!type)                           e.type    = "Please select a type";
    if (!message.trim())                 e.message = "Please enter your message";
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
      setType(""); setMessage(""); setErrors({});
      fetchHistory();
      setTimeout(() => setSuccess(false), 4000);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    }) : "—";

  return (
    <div className="min-h-screen bg-[#F4F6FB] overflow-x-hidden font-sans">

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">
              Feedback & Complaints
            </h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Submit concerns or suggestions to the administration.
            </p>
          </div>
          {!loadingHistory && (
            <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
              bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full px-4 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              {history.length} Submission{history.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className={`transition-all duration-300 pt-16 min-h-screen flex flex-col
        ${open ? "ml-64" : "ml-20"}`}>
        <div className="flex-1 flex flex-col px-8 py-8 gap-6">

          {/* PAGE TITLE */}
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
              Feedback & Complaints
            </h2>
            <p className="text-sm text-gray-500 mt-1">Academic Year 2023–24</p>
          </div>

          {/* ── SUBMIT FORM ── */}
          <div className="bg-white rounded-2xl border border-gray-200 border-t-4
            border-t-indigo-500 shadow-sm overflow-hidden">

            {/* Card header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center
                justify-center shrink-0">
                <MessageSquare size={14} className="text-indigo-600" />
              </span>
              <div>
                <h2 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                  Submit Feedback / Complaint
                </h2>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Provide detailed information to help us address your query.
                </p>
              </div>
            </div>

            <div className="p-6 flex flex-col gap-5">

              {/* Success banner */}
              {success && (
                <div className="flex items-center gap-3 bg-emerald-50 border
                  border-emerald-200 rounded-2xl px-5 py-3">
                  <CheckCircle size={16} className="text-emerald-500 shrink-0" />
                  <p className="text-sm font-semibold text-emerald-700">
                    Feedback submitted successfully! We'll review it shortly.
                  </p>
                </div>
              )}

              {/* Type select */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Type <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <select
                    value={type}
                    onChange={(e) => { setType(e.target.value); setErrors({ ...errors, type: "" }); }}
                    className={`w-full appearance-none border rounded-xl px-4 py-3 pr-10 text-sm
                      text-gray-700 bg-white focus:outline-none focus:ring-2
                      focus:ring-indigo-300 focus:border-transparent transition
                      ${errors.type ? "border-rose-400" : "border-gray-200"}`}
                  >
                    <option value="">Select type…</option>
                    <option value="Feedback">Feedback</option>
                    <option value="Suggestion">Suggestion</option>
                    <option value="Complaint">Complaint</option>
                  </select>
                  <ChevronDown size={15} className="absolute right-3 top-1/2
                    -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
                {errors.type && (
                  <p className="text-rose-500 text-xs font-medium">{errors.type}</p>
                )}
              </div>

              {/* Message textarea */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Message <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={5}
                  placeholder="Write your detailed feedback here…"
                  value={message}
                  onChange={(e) => { setMessage(e.target.value); setErrors({ ...errors, message: "" }); }}
                  className={`w-full border rounded-xl px-4 py-3 text-sm text-gray-700
                    placeholder-gray-300 resize-none focus:outline-none focus:ring-2
                    focus:ring-indigo-300 focus:border-transparent transition
                    ${errors.message ? "border-rose-400" : "border-gray-200"}`}
                />
                <div className="flex justify-between">
                  {errors.message
                    ? <p className="text-rose-500 text-xs font-medium">{errors.message}</p>
                    : <span />}
                  <span className="text-xs text-gray-400 font-medium">
                    {message.length} chars
                  </span>
                </div>
              </div>

              {/* Submit button */}
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="self-start inline-flex items-center gap-2 bg-indigo-600 text-white
                  px-6 py-3 rounded-xl font-semibold text-sm shadow-sm
                  hover:bg-indigo-700 active:scale-95 transition-all duration-150
                  disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10"
                        stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Submitting…
                  </>
                ) : "Submit Feedback →"}
              </button>
            </div>
          </div>

          {/* ── HISTORY ── */}
          <div className="bg-white rounded-2xl border border-gray-200 border-t-4
            border-t-violet-500 shadow-sm overflow-hidden">

            {/* Card header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-violet-500" />
                <h2 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                  My Submission History
                </h2>
              </div>
              <span className="text-xs font-semibold text-gray-400">
                {history.length} submission{history.length !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Loading */}
            {loadingHistory ? (
              <div className="p-6 flex flex-col gap-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-gray-50 rounded-2xl animate-pulse" />
                ))}
              </div>

            /* Empty */
            ) : history.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <div className="w-12 h-12 rounded-2xl bg-violet-50 border border-violet-100
                  flex items-center justify-center mx-auto mb-4">
                  <MessageSquare size={20} className="text-violet-300" />
                </div>
                <p className="font-bold text-gray-600 text-sm">No submissions yet</p>
                <p className="text-gray-400 text-xs mt-1">
                  Submit your first feedback using the form above.
                </p>
              </div>

            /* List */
            ) : (
              history.map((f, i) => {
                const ts = typeStyles[f.type] || { badge: "bg-gray-100 text-gray-600 border-gray-200", dot: "bg-gray-400" };
                const rs = readStyles[f.readStatus] || readStyles.Unread;
                return (
                  <div
                    key={f.feedbackId ?? i}
                    className={`px-6 py-4 flex items-start justify-between gap-4
                      hover:bg-gray-50 transition-colors duration-150
                      ${i !== history.length - 1 ? "border-b border-gray-100" : ""}`}
                  >
                    <div className="flex-1 min-w-0">
                      {/* Type + read status badges */}
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5
                          rounded-full text-[10px] font-bold border ${ts.badge}`}>
                          <span className={`w-1 h-1 rounded-full ${ts.dot}`} />
                          {f.type}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold
                          border ${rs}`}>
                          {f.readStatus}
                        </span>
                      </div>
                      {/* Message preview */}
                      <p className="text-sm text-gray-700 leading-relaxed line-clamp-2">
                        {f.message}
                      </p>
                    </div>

                    {/* Date */}
                    <div className="flex items-center gap-1.5 text-xs text-gray-400
                      font-medium shrink-0">
                      <Clock size={12} />
                      {formatDate(f.submittedAt)}
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>
      </main>
    </div>
  );
} 