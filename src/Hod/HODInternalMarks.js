import { useState, useMemo, useEffect } from "react";
import {
  CheckCircle, RotateCcw, Users, Clock, Award, Layers,
  UserCheck, MessageSquare, X, Check, FileText, Bell,
  Search, Eye, ChevronDown, AlertCircle, Send,
  ThumbsUp, Lock, Inbox,
} from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import axios from "../api/axiosConfig";

// ─── Status meta ──────────────────────────────────────────────────────────────
const STATUS_META = {
  SUBMITTED:   { label: "Submitted",   bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-200",    dot: "bg-blue-500"    },
  APPROVED:    { label: "Approved",    bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500" },
  RETURNED:    { label: "Returned",    bg: "bg-rose-50",    text: "text-rose-600",    border: "border-rose-200",    dot: "bg-rose-500"    },
  DRAFT:       { label: "Draft",       bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200",   dot: "bg-amber-400"   },
  NOT_STARTED: { label: "Not Started", bg: "bg-gray-50",    text: "text-gray-500",    border: "border-gray-200",    dot: "bg-gray-400"    },
};

const COMP_STYLE = {
  Assignment: { bg: "bg-emerald-100", text: "text-emerald-700" },
  Quiz:       { bg: "bg-amber-100",   text: "text-amber-700"   },
  Exam:       { bg: "bg-indigo-100",  text: "text-indigo-700"  },
  Practical:  { bg: "bg-purple-100",  text: "text-purple-700"  },
};

// Avatar colors cycle
const AVATAR_COLORS = [
  "bg-indigo-100 text-indigo-700", "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",       "bg-emerald-100 text-emerald-700",
  "bg-rose-100 text-rose-700",     "bg-amber-100 text-amber-700",
];

function initials(name) {
  if (!name) return "??";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function avatarColor(id) {
  return AVATAR_COLORS[(Number(id) || 0) % AVATAR_COLORS.length];
}

// ─── Small UI pieces ──────────────────────────────────────────────────────────
function StatusChip({ status, size = "md" }) {
  const m  = STATUS_META[status] || STATUS_META.NOT_STARTED;
  const sz = size === "sm" ? "text-[10px] px-2 py-0.5 gap-1" : "text-[11px] px-2.5 py-1 gap-1.5";
  return (
    <span className={`inline-flex items-center font-bold rounded-full border whitespace-nowrap ${m.bg} ${m.text} ${m.border} ${sz}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${m.dot}`} />
      {m.label}
    </span>
  );
}

function Avatar({ name, id, size = 8 }) {
  const sizeMap = { 7: "w-7 h-7 text-xs", 8: "w-8 h-8 text-xs", 9: "w-9 h-9 text-sm", 10: "w-10 h-10 text-sm" };
  return (
    <div className={`${sizeMap[size] || "w-8 h-8 text-xs"} rounded-xl flex items-center justify-center font-black shrink-0 ${avatarColor(id)}`}>
      {initials(name)}
    </div>
  );
}

function IconBtn({ icon, tooltip, onClick, variant = "neutral", disabled = false }) {
  const variants = {
    neutral: "bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600",
    approve: "bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white border border-emerald-200",
    return:  "bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-200",
    locked:  "bg-gray-50 text-gray-300 border border-gray-100 cursor-not-allowed",
  };
  return (
    <div className="relative group">
      <button onClick={disabled ? undefined : onClick} disabled={disabled}
        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 active:scale-90 ${variants[variant]}`}>
        {icon}
      </button>
      {tooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded-lg bg-gray-900 text-white
          text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
          {tooltip}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
        </div>
      )}
    </div>
  );
}

// ─── Return modal ─────────────────────────────────────────────────────────────
function ReturnModal({ submission, onClose, onConfirm }) {
  const [note, setNote] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 z-10">
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center shrink-0">
              <RotateCcw size={18} className="text-rose-500" />
            </div>
            <div>
              <p className="font-black text-sm text-gray-900">Return for Correction</p>
              <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[200px]">{submission.subjectName}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-gray-200">
            <X size={14} className="text-gray-500" />
          </button>
        </div>
        <div className="mb-4 px-3 py-2.5 bg-gray-50 rounded-xl flex items-center gap-2.5 border border-gray-100">
          <Avatar name={submission.facultyName} id={submission.facultyId} size={7} />
          <div>
            <p className="text-xs font-black text-gray-700">{submission.facultyName}</p>
            <p className="text-[10px] text-gray-400">{submission.year} · Div {submission.division}</p>
          </div>
        </div>
        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
          Note to Faculty <span className="text-rose-400">*</span>
        </label>
        <textarea value={note} onChange={e => setNote(e.target.value)}
          placeholder="Describe what needs to be corrected…" rows={4}
          className="w-full rounded-xl border-2 border-gray-200 focus:border-rose-300 px-4 py-3 text-sm font-medium text-gray-700 outline-none resize-none transition-colors" />
        <div className="flex gap-3 mt-4">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 text-sm font-black text-gray-500 hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={() => note.trim() && onConfirm(note)} disabled={!note.trim()}
            className={`flex-1 py-2.5 rounded-xl text-sm font-black transition-all active:scale-95 flex items-center justify-center gap-2
              ${note.trim() ? "bg-rose-500 text-white hover:bg-rose-600" : "bg-gray-100 text-gray-300 cursor-not-allowed"}`}>
            <Send size={14} /> Send Back
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Detail panel ─────────────────────────────────────────────────────────────
function MarksDetailPanel({ submission, students, onClose, onApprove, onReturn }) {
  const comps    = submission.components || [];
  const maxTotal = comps.reduce((a, c) => a + Number(c.maxMarks), 0);
  const canAct   = submission.status === "SUBMITTED";

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col overflow-hidden z-10">

        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-black text-gray-900 truncate text-base">{submission.subjectName}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {submission.year} · {submission.classLabel} · Div {submission.division} · {submission.sem}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Avatar name={submission.facultyName} id={submission.facultyId} size={7} />
                <span className="text-xs font-semibold text-gray-600">{submission.facultyName}</span>
                {submission.submittedAt && (
                  <span className="text-[10px] text-gray-400">· {submission.submittedAt}</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <StatusChip status={submission.status} />
              <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100">
                <X size={14} className="text-gray-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Component chips */}
        <div className="px-6 py-3 border-b border-gray-100 flex items-center gap-2 flex-wrap bg-white shrink-0">
          {comps.map(c => {
            const st = COMP_STYLE[c.type] || COMP_STYLE.Assignment;
            return (
              <span key={c.id} className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${st.bg} ${st.text}`}>
                {c.name}<span className="opacity-50">/{c.maxMarks}</span>
              </span>
            );
          })}
          <span className="ml-auto text-xs font-bold text-gray-500 shrink-0">
            Total: <span className="text-gray-800 font-black">{maxTotal}</span>
          </span>
        </div>

        {/* Student rows */}
        <div className="flex-1 overflow-y-auto">
          {students.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <FileText size={24} className="text-gray-200 mb-3" />
              <p className="text-sm font-bold text-gray-400">No marks entered yet.</p>
            </div>
          ) : (
            <>
              <div className="grid px-6 py-2.5 bg-gray-50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest sticky top-0 z-10"
                style={{ gridTemplateColumns: `40px 1fr ${comps.map(() => "72px").join(" ")} 68px 56px` }}>
                <div>#</div><div>Student</div>
                {comps.map(c => <div key={c.id} className="text-center">{c.name}</div>)}
                <div className="text-center">Total</div>
                <div className="text-center">%</div>
              </div>
              {students.map((s, idx) => {
                const total = comps.reduce((a, c) => a + (Number(s.marks?.[c.id]) || 0), 0);
                const pct   = maxTotal ? Math.round((total / maxTotal) * 100) : 0;
                return (
                  <div key={s.id} className="grid px-6 py-3.5 border-b border-gray-100 items-center hover:bg-gray-50/60"
                    style={{ gridTemplateColumns: `40px 1fr ${comps.map(() => "72px").join(" ")} 68px 56px` }}>
                    <span className="text-xs font-black text-gray-300">{idx + 1}</span>
                    <div>
                      <p className="text-sm font-bold text-gray-900 leading-tight">{s.name}</p>
                      <p className="text-[11px] text-gray-400">{s.rollNo}</p>
                    </div>
                    {comps.map(c => {
                      const v  = s.marks?.[c.id] ?? null;
                      const cp = v !== null ? Number(v) / Number(c.maxMarks) : null;
                      return (
                        <div key={c.id} className="text-center">
                          <span className={`text-sm font-black ${v === null ? "text-gray-200" : cp >= 0.8 ? "text-emerald-600" : cp >= 0.5 ? "text-amber-600" : "text-rose-600"}`}>
                            {v ?? "—"}
                          </span>
                        </div>
                      );
                    })}
                    <div className="text-center">
                      <span className="text-sm font-black text-gray-800">{total}</span>
                      <span className="text-[10px] text-gray-400">/{maxTotal}</span>
                    </div>
                    <div className="text-center">
                      <span className={`text-[11px] font-black px-1.5 py-0.5 rounded-lg
                        ${pct >= 75 ? "bg-emerald-50 text-emerald-700" : pct >= 50 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"}`}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {submission.returnNote && (
          <div className="px-6 py-3 border-t border-rose-100 bg-rose-50 flex items-start gap-2 shrink-0">
            <MessageSquare size={13} className="text-rose-400 mt-0.5 shrink-0" />
            <p className="text-xs text-rose-600 font-medium">
              <span className="font-black">Return note: </span>{submission.returnNote}
            </p>
          </div>
        )}

        {canAct && (
          <div className="px-6 py-4 border-t border-gray-100 bg-white flex items-center justify-end gap-3 shrink-0">
            <button onClick={() => { onReturn(submission); onClose(); }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-rose-200 text-rose-600 text-sm font-black hover:bg-rose-50 active:scale-95 transition-all">
              <RotateCcw size={14} /> Return
            </button>
            <button onClick={() => { onApprove(submission.id); onClose(); }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-black hover:bg-emerald-600 shadow-sm active:scale-95 transition-all">
              <Check size={14} strokeWidth={3} /> Approve
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function HODInternalMarks() {
  const { open } = useSidebar();

  const [submissions,    setSubmissions]    = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState(null);
  const [filterStatus,   setFilterStatus]   = useState("ALL");
  const [filterFaculty,  setFilterFaculty]  = useState("ALL");
  const [searchQuery,    setSearchQuery]    = useState("");
  const [returnModal,    setReturnModal]    = useState(null);
  const [detailPanel,    setDetailPanel]    = useState(null);   // submission obj
  const [detailStudents, setDetailStudents] = useState([]);     // students for detail panel
  const [detailLoading,  setDetailLoading]  = useState(false);
  const [expandedFaculty,setExpandedFaculty]= useState(null);
  const [hodProfile,     setHodProfile]     = useState({ name: "HOD", department: "Department", initials: "HD" });

  const BASE = "/api/internal-marks/hod";

  // ── Fetch all submissions ─────────────────────────────────────────────────
  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axios.get(`${BASE}/all-submissions`);
      setSubmissions(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load submissions");
    } finally {
      setLoading(false);
    }
  };

  // ── Fetch HOD profile ─────────────────────────────────────────────────────
  const fetchProfile = async () => {
    try {
      const { data } = await axios.get(`${BASE}/profile`);
      if (data?.data) {
        setHodProfile({
          name:       data.data.name       || "HOD",
          department: data.data.department || "Department",
          initials:   data.data.initials   || "HD",
        });
      }
    } catch { /* non-critical */ }
  };

  useEffect(() => {
    fetchSubmissions();
    fetchProfile();
  }, []);

  // ── View detail (fetch student marks) ────────────────────────────────────
  const handleViewDetail = async (sub) => {
    setDetailPanel(sub);
    setDetailStudents([]);
    setDetailLoading(true);
    try {
      const { data } = await axios.get(`${BASE}/submission/${sub.id}`);
      // data.data = { submission: {...}, marks: [{studentId,name,rollNo,componentId,value},...] }
      // OR data.data = { submission, marks: {studentId:{componentId:val}} }
      const payload = data?.data || {};
      const rawMarks = payload.marks || [];

      // Build student list with marks map { componentId: value }
      // Backend getSubmissionDetail returns { submission, marks: [StudentInternalMarkDTO] }
      // Each mark has: studentId, studentName, rollNo, componentId, marksObtained
      const studentMap = {};
      if (Array.isArray(rawMarks)) {
        rawMarks.forEach(m => {
          const sid = String(m.studentId ?? m.student?.studentId);
          if (!studentMap[sid]) {
            studentMap[sid] = {
              id:     sid,
              name:   m.studentName ?? m.student?.name ?? "—",
              rollNo: m.rollNo      ?? m.student?.rollNo ?? "—",
              marks:  {},
            };
          }
          const cid = String(m.componentId ?? m.component?.componentId);
          studentMap[sid].marks[cid] = m.marksObtained ?? m.value ?? null;
        });
      }
      setDetailStudents(Object.values(studentMap));
    } catch (err) {
      console.error("detail fetch error:", err);
      setDetailStudents([]);
    } finally {
      setDetailLoading(false);
    }
  };

  // ── Approve ───────────────────────────────────────────────────────────────
  const handleApprove = async (id) => {
    try {
      await axios.post(`${BASE}/approve/${id}`);
      setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: "APPROVED" } : s));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to approve");
    }
  };

  // ── Return ────────────────────────────────────────────────────────────────
  const handleReturn = async (id, note) => {
    try {
      await axios.post(`${BASE}/return/${id}`, { note });
      setSubmissions(prev => prev.map(s => s.id === id ? { ...s, status: "RETURNED", returnNote: note } : s));
      setReturnModal(null);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to return");
    }
  };

  // ── Derived ───────────────────────────────────────────────────────────────
  const facultyList = useMemo(() => {
    const map = {};
    submissions.forEach(s => {
      if (s.facultyId && !map[s.facultyId]) {
        map[s.facultyId] = { id: s.facultyId, name: s.facultyName || "Faculty" };
      }
    });
    return Object.values(map);
  }, [submissions]);

  const stats = useMemo(() => ({
    total:     submissions.length,
    submitted: submissions.filter(s => s.status === "SUBMITTED").length,
    approved:  submissions.filter(s => s.status === "APPROVED").length,
    returned:  submissions.filter(s => s.status === "RETURNED").length,
    pending:   submissions.filter(s => s.status === "DRAFT" || s.status === "NOT_STARTED").length,
  }), [submissions]);

  const filtered = useMemo(() => submissions.filter(s => {
    const matchStatus  = filterStatus  === "ALL" || s.status === filterStatus;
    const matchFaculty = filterFaculty === "ALL" || String(s.facultyId) === String(filterFaculty);
    const matchSearch  = !searchQuery  || s.subjectName?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchFaculty && matchSearch;
  }), [submissions, filterStatus, filterFaculty, searchQuery]);

  const facultySummary = useMemo(() => facultyList.map(f => {
    const subs = submissions.filter(s => String(s.facultyId) === String(f.id));
    return {
      ...f,
      total:     subs.length,
      submitted: subs.filter(s => s.status === "SUBMITTED").length,
      approved:  subs.filter(s => s.status === "APPROVED").length,
      returned:  subs.filter(s => s.status === "RETURNED").length,
      pending:   subs.filter(s => s.status === "DRAFT" || s.status === "NOT_STARTED").length,
      subs,
    };
  }), [submissions, facultyList]);

  const activeFilters = [
    filterStatus  !== "ALL" && { label: STATUS_META[filterStatus]?.label, clear: () => setFilterStatus("ALL")  },
    filterFaculty !== "ALL" && { label: facultyList.find(f => String(f.id) === String(filterFaculty))?.name, clear: () => setFilterFaculty("ALL") },
    searchQuery             && { label: `"${searchQuery}"`, clear: () => setSearchQuery("") },
  ].filter(Boolean);

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-bold text-gray-500">Loading submissions…</p>
      </div>
    </div>
  );

  // ── Error ─────────────────────────────────────────────────────────────────
  if (error) return (
    <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
      <div className="text-center max-w-sm">
        <AlertCircle size={40} className="text-rose-400 mx-auto mb-3" />
        <p className="font-black text-gray-800 mb-1">Failed to Load</p>
        <p className="text-sm text-gray-500 mb-4">{error}</p>
        <button onClick={fetchSubmissions} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700">
          Retry
        </button>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {/* Header */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200 shadow-sm transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-5 sm:px-6 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-base font-black text-gray-900 truncate">Internal Marks · HOD Review</h1>
            <p className="text-[11px] text-gray-400 hidden sm:block">Approve or return submissions · 2024–25</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {stats.submitted > 0 && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-50 text-blue-600 border border-blue-200 rounded-full px-2.5 py-1.5">
                <Bell size={11} className="animate-pulse" /> {stats.submitted} awaiting
              </span>
            )}
            <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-xl px-2.5 py-1.5">
              <div className="w-7 h-7 rounded-lg bg-indigo-200 text-indigo-800 text-xs font-black flex items-center justify-center">
                {hodProfile.initials}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-black text-indigo-800 leading-none">{hodProfile.name}</p>
                <p className="text-[10px] text-indigo-400">HOD · {hodProfile.department}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>

        {/* Banner */}
        <div className="w-full px-6 sm:px-8 py-8 relative overflow-hidden"
          style={{ background: "linear-gradient(135deg,#0f172a 0%,#1e1b4b 55%,#312e81 100%)" }}>
          <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-44 h-44 rounded-full bg-white/5 pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-3 py-1 mb-3">
                <UserCheck size={11} className="text-indigo-300" />
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">HOD Dashboard</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-none">Department Overview</h2>
              <p className="text-indigo-300 text-sm mt-2">{hodProfile.department} · {submissions.length} subjects total</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { icon: <Clock size={16} />,       label: "Awaiting", value: stats.submitted, accent: "border-blue-400/30 bg-blue-500/10",       vc: "text-blue-200"    },
                { icon: <CheckCircle size={16} />, label: "Approved", value: stats.approved,  accent: "border-emerald-400/30 bg-emerald-500/10", vc: "text-emerald-200" },
                { icon: <RotateCcw size={16} />,   label: "Returned", value: stats.returned,  accent: "border-rose-400/30 bg-rose-500/10",       vc: "text-rose-200"    },
                { icon: <FileText size={16} />,    label: "Pending",  value: stats.pending,   accent: "border-amber-400/30 bg-amber-500/10",     vc: "text-amber-200"   },
              ].map(s => (
                <div key={s.label} className={`border rounded-2xl px-3 py-3 flex items-center gap-2.5 ${s.accent}`}>
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-white shrink-0">{s.icon}</div>
                  <div>
                    <p className="text-[9px] font-black text-indigo-300/70 uppercase tracking-widest leading-none mb-1">{s.label}</p>
                    <p className={`text-2xl font-black leading-none ${s.vc}`}>{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative z-10 mt-6">
            <div className="flex justify-between mb-2">
              <span className="text-[11px] font-semibold text-indigo-300">Approval Progress</span>
              <span className="text-[11px] font-black text-white">{stats.approved}/{stats.total} approved</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden flex">
              {stats.total > 0 && <>
                <div className="h-full bg-emerald-400 transition-all duration-700" style={{ width: `${(stats.approved  / stats.total) * 100}%` }} />
                <div className="h-full bg-blue-400   transition-all duration-700" style={{ width: `${(stats.submitted / stats.total) * 100}%` }} />
                <div className="h-full bg-rose-400   transition-all duration-700" style={{ width: `${(stats.returned  / stats.total) * 100}%` }} />
              </>}
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 flex flex-col gap-5">

          {/* Faculty summary cards */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center">
                <Users size={13} className="text-indigo-500" />
              </div>
              <h3 className="font-black text-[11px] uppercase tracking-widest text-gray-500">Faculty Summary</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {facultySummary.map(f => (
                <button key={f.id}
                  onClick={() => setExpandedFaculty(expandedFaculty === f.id ? null : f.id)}
                  className={`text-left bg-white rounded-2xl border p-4 shadow-sm transition-all duration-200
                    ${expandedFaculty === f.id ? "border-indigo-300 ring-2 ring-indigo-100 shadow-md" : "border-gray-100 hover:border-gray-200 hover:shadow-md"}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar name={f.name} id={f.id} size={9} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-gray-900 truncate leading-tight">{f.name}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{f.total} subject{f.total !== 1 ? "s" : ""}</p>
                    </div>
                    <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 shrink-0 ${expandedFaculty === f.id ? "rotate-180" : ""}`} />
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { val: f.submitted, label: "Due",  color: "bg-blue-50 text-blue-700"      },
                      { val: f.approved,  label: "Done", color: "bg-emerald-50 text-emerald-700" },
                      { val: f.returned,  label: "Back", color: "bg-rose-50 text-rose-600"       },
                      { val: f.pending,   label: "Idle", color: "bg-gray-50 text-gray-400"       },
                    ].map(item => (
                      <div key={item.label} className={`rounded-xl px-1 py-2 text-center ${item.color}`}>
                        <p className="text-lg font-black leading-none">{item.val}</p>
                        <p className="text-[9px] font-bold mt-0.5 uppercase tracking-wider opacity-70">{item.label}</p>
                      </div>
                    ))}
                  </div>
                </button>
              ))}
            </div>

            {expandedFaculty && (() => {
              const f = facultySummary.find(x => String(x.id) === String(expandedFaculty));
              if (!f) return null;
              return (
                <div className="mt-2 bg-white rounded-2xl border border-indigo-100 shadow-sm overflow-hidden">
                  <div className="px-5 py-3 border-b border-gray-100 bg-indigo-50/50 flex items-center gap-2.5">
                    <Avatar name={f.name} id={f.id} size={7} />
                    <span className="text-sm font-black text-gray-800">{f.name}</span>
                    <span className="text-xs text-gray-400">— Assigned Subjects</span>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {f.subs.map(s => (
                      <div key={s.id}
                        className={`px-5 py-3.5 flex items-center gap-3 hover:bg-gray-50/70 transition-colors ${s.status === "SUBMITTED" ? "bg-blue-50/30" : ""}`}>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-800 truncate">{s.subjectName}</p>
                          <p className="text-[11px] text-gray-400 mt-0.5">{s.year} · Div {s.division} · {s.sem}</p>
                        </div>
                        <StatusChip status={s.status} size="sm" />
                        <div className="flex items-center gap-1.5 shrink-0">
                          {s.status === "SUBMITTED" && (
                            <>
                              <IconBtn icon={<ThumbsUp size={13} />}  tooltip="Approve" variant="approve" onClick={() => handleApprove(s.id)} />
                              <IconBtn icon={<RotateCcw size={13} />} tooltip="Return"  variant="return"  onClick={() => setReturnModal(s)}   />
                            </>
                          )}
                          <IconBtn icon={<Eye size={13} />} tooltip="View Marks" variant="neutral" onClick={() => handleViewDetail(s)} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </section>

          {/* All submissions table */}
          <section className="bg-white rounded-3xl border border-gray-100 border-t-4 border-t-indigo-500 shadow-sm overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                    <Layers size={15} className="text-indigo-500" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm uppercase tracking-widest text-gray-700">All Submissions</h3>
                    <p className="text-[11px] text-gray-400 mt-0.5">{filtered.length} of {submissions.length} shown</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Search…"
                      className="pl-8 pr-3 py-2 rounded-xl border-2 border-gray-200 text-xs font-medium text-gray-700 outline-none focus:border-indigo-300 w-28 sm:w-36 bg-gray-50" />
                  </div>
                  <div className="relative">
                    <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                      className="appearance-none pl-3 pr-7 py-2 rounded-xl border-2 border-gray-200 text-xs font-bold text-gray-700 outline-none focus:border-indigo-300 cursor-pointer bg-gray-50">
                      <option value="ALL">All Status</option>
                      {Object.entries(STATUS_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                    <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                  <div className="relative">
                    <select value={filterFaculty} onChange={e => setFilterFaculty(e.target.value)}
                      className="appearance-none pl-3 pr-7 py-2 rounded-xl border-2 border-gray-200 text-xs font-bold text-gray-700 outline-none focus:border-indigo-300 cursor-pointer bg-gray-50 max-w-[130px]">
                      <option value="ALL">All Faculty</option>
                      {facultyList.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </select>
                    <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>
              {activeFilters.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Filters:</span>
                  {activeFilters.map((f, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-full px-2.5 py-1">
                      {f.label}<button onClick={f.clear}><X size={10} strokeWidth={3} /></button>
                    </span>
                  ))}
                  <button onClick={() => { setFilterStatus("ALL"); setFilterFaculty("ALL"); setSearchQuery(""); }}
                    className="text-[11px] font-black text-gray-400 hover:text-rose-500">Clear all</button>
                </div>
              )}
            </div>

            {/* Column headers */}
            <div className="hidden sm:grid px-6 py-2.5 bg-gray-50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest"
              style={{ gridTemplateColumns: "1fr 150px 110px 64px 110px 96px" }}>
              <div>Subject</div><div>Faculty</div><div>Class / Div</div>
              <div className="text-center">Students</div><div className="text-center">Status</div>
              <div className="text-right">Actions</div>
            </div>

            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Inbox size={24} className="text-gray-200 mb-3" />
                <p className="text-sm font-bold text-gray-400">No submissions match your filters.</p>
                <button onClick={() => { setFilterStatus("ALL"); setFilterFaculty("ALL"); setSearchQuery(""); }}
                  className="mt-3 text-xs font-bold text-indigo-500 hover:underline">Clear filters</button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filtered.map(sub => {
                  const isSubmitted = sub.status === "SUBMITTED";
                  const rowBg = isSubmitted ? "bg-blue-50/20 hover:bg-blue-50/40"
                    : sub.status === "RETURNED" ? "bg-rose-50/15 hover:bg-rose-50/30"
                    : "hover:bg-gray-50/60";
                  return (
                    <div key={sub.id} className={`transition-colors ${rowBg}`}>
                      {/* Desktop */}
                      <div className="hidden sm:grid px-6 py-4 items-center gap-2"
                        style={{ gridTemplateColumns: "1fr 150px 110px 64px 110px 96px" }}>
                        <div className="min-w-0 pr-2">
                          <p className="text-sm font-bold text-gray-900 truncate">{sub.subjectName}</p>
                          <p className="text-[11px] text-gray-400 mt-0.5">{sub.year} · {sub.sem}</p>
                          {sub.returnNote && (
                            <div className="mt-1 flex items-center gap-1 text-[10px] text-rose-500">
                              <MessageSquare size={9} className="shrink-0" />
                              <span className="truncate max-w-[160px]">{sub.returnNote}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 min-w-0">
                          <Avatar name={sub.facultyName} id={sub.facultyId} size={7} />
                          <span className="text-xs font-semibold text-gray-700 truncate">{sub.facultyName}</span>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-700 truncate">{sub.classLabel}</p>
                          <p className="text-[11px] text-gray-400">Div {sub.division}</p>
                        </div>
                        <div className="text-center">
                          <span className="text-sm font-black text-gray-700">{sub.studentCount ?? "—"}</span>
                        </div>
                        <div className="flex justify-center"><StatusChip status={sub.status} /></div>
                        <div className="flex items-center justify-end gap-1.5">
                          <IconBtn icon={<Eye size={14} />} tooltip="View Marks" variant="neutral" onClick={() => handleViewDetail(sub)} />
                          {isSubmitted && (
                            <>
                              <IconBtn icon={<ThumbsUp size={14} />}  tooltip="Approve" variant="approve" onClick={() => handleApprove(sub.id)} />
                              <IconBtn icon={<RotateCcw size={14} />} tooltip="Return"  variant="return"  onClick={() => setReturnModal(sub)}   />
                            </>
                          )}
                          {sub.status === "APPROVED" && (
                            <IconBtn icon={<Lock size={13} />} tooltip="Locked" variant="locked" disabled />
                          )}
                        </div>
                      </div>

                      {/* Mobile */}
                      <div className="sm:hidden px-4 py-3.5 flex flex-col gap-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-gray-900">{sub.subjectName}</p>
                            <p className="text-[11px] text-gray-400 mt-0.5">{sub.year} · Div {sub.division} · {sub.sem}</p>
                          </div>
                          <StatusChip status={sub.status} />
                        </div>
                        <div className="flex items-center gap-2">
                          <Avatar name={sub.facultyName} id={sub.facultyId} size={7} />
                          <span className="text-xs font-semibold text-gray-600">{sub.facultyName}</span>
                        </div>
                        <div className="flex items-center gap-2 pt-0.5">
                          <button onClick={() => handleViewDetail(sub)}
                            className="flex-1 py-2 rounded-xl bg-gray-100 text-xs font-black text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-center gap-1.5">
                            <Eye size={13} /> View
                          </button>
                          {isSubmitted && (
                            <>
                              <button onClick={() => handleApprove(sub.id)}
                                className="flex-1 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-600 hover:bg-emerald-500 hover:text-white flex items-center justify-center gap-1.5">
                                <Check size={13} strokeWidth={3} /> Approve
                              </button>
                              <button onClick={() => setReturnModal(sub)}
                                className="flex-1 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-black text-rose-600 hover:bg-rose-500 hover:text-white flex items-center justify-center gap-1.5">
                                <RotateCcw size={13} /> Return
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="flex items-start gap-2.5 px-4 py-3.5 bg-blue-50 border border-blue-100 rounded-2xl">
            <AlertCircle size={14} className="text-blue-400 shrink-0 mt-0.5" />
            <p className="text-xs text-blue-600 font-medium leading-relaxed">
              <strong>Approving</strong> locks the submission. <strong>Returning</strong> sends it back with your note. Approved marks become visible to students.
            </p>
          </div>

        </div>
      </div>

      {/* Modals */}
      {returnModal && (
        <ReturnModal submission={returnModal} onClose={() => setReturnModal(null)}
          onConfirm={note => handleReturn(returnModal.id, note)} />
      )}
      {detailPanel && (
        <MarksDetailPanel
          submission={detailPanel}
          students={detailLoading ? [] : detailStudents}
          onClose={() => { setDetailPanel(null); setDetailStudents([]); }}
          onApprove={id => { handleApprove(id); setDetailPanel(prev => prev ? { ...prev, status: "APPROVED" } : null); }}
          onReturn={sub => setReturnModal(sub)}
        />
      )}
    </div>
  );
}