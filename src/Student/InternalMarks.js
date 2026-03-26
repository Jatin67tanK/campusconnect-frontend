import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen, TrendingUp, AlertCircle, ChevronDown,
  BarChart2, CheckCircle, Clock,
  GraduationCap, Star, Info,
} from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import axios from "../api/axiosConfig";

/* ── Color helpers ── */
const compTypeStyle = {
  Assignment: { bg: "bg-emerald-100", text: "text-emerald-700", bar: "bg-emerald-500" },
  Quiz: { bg: "bg-amber-100", text: "text-amber-700", bar: "bg-amber-500" },
  Exam: { bg: "bg-indigo-100", text: "text-indigo-700", bar: "bg-indigo-500" },
  Practical: { bg: "bg-purple-100", text: "text-purple-700", bar: "bg-purple-500" },
};

function pctColor(pct) {
  if (pct === null) return { text: "text-gray-300", bg: "bg-gray-50", badge: "bg-gray-100 text-gray-400" };
  if (pct >= 75) return { text: "text-emerald-600", bg: "bg-emerald-50", badge: "bg-emerald-100 text-emerald-700" };
  if (pct >= 50) return { text: "text-amber-600", bg: "bg-amber-50", badge: "bg-amber-100 text-amber-700" };
  return { text: "text-rose-600", bg: "bg-rose-50", badge: "bg-rose-100 text-rose-700" };
}

/* ── StatusChip ── */
function StatusChip({ status }) {
  const map = {
    APPROVED: { label: "Approved", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", dot: "bg-emerald-500" },
    SUBMITTED: { label: "Submitted", bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", dot: "bg-blue-500" },
    DRAFT: { label: "Pending", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", dot: "bg-amber-400" },
    RETURNED: { label: "Returned", bg: "bg-rose-50", text: "text-rose-600", border: "border-rose-200", dot: "bg-rose-500" },
    NOT_STARTED: { label: "Not Started", bg: "bg-gray-50", text: "text-gray-500", border: "border-gray-200", dot: "bg-gray-400" },
  };
  const m = map[status] || map.NOT_STARTED;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${m.bg} ${m.text} ${m.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

/* ── DonutRing ── */
function DonutRing({ pct, size = 56 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const filled = pct !== null ? (pct / 100) * circ : 0;
  const color = pct === null ? "#e5e7eb"
    : pct >= 75 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f3f4f6" strokeWidth={6} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={6}
        strokeDasharray={`${filled} ${circ - filled}`} strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.8s cubic-bezier(.4,0,.2,1)" }} />
    </svg>
  );
}

/* ── SubjectCard ── */
function SubjectCard({ subj, isOpen, onToggle }) {
  // Backend sends: { subjectName, status, components:[{name,type,maxMarks,marksObtained}] }
  // isVisible = student can see marks (SUBMITTED or APPROVED)
  const isVisible = subj.status === "SUBMITTED" || subj.status === "APPROVED";
  const visibleComps = isVisible
    ? subj.components.filter(c => c.scored !== null && c.scored !== undefined)
    : [];
  const totalScored = visibleComps.reduce((a, c) => a + Number(c.scored), 0);
  const totalMax = subj.components.reduce((a, c) => a + Number(c.maxMarks), 0);
  const pct = totalMax && visibleComps.length === subj.components.length
    ? Math.round((totalScored / totalMax) * 100) : null;
  const col = pctColor(pct);

  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300 ${isOpen ? "shadow-md" : ""}`}>
      <button onClick={onToggle}
        className="w-full px-5 py-4 flex items-center gap-4 hover:bg-gray-50/60 transition-colors text-left">
        <div className="relative shrink-0">
          <DonutRing pct={isVisible ? pct : null} size={52} />
          <span className={`absolute inset-0 flex items-center justify-center text-[11px] font-black ${col.text}`}>
            {isVisible && pct !== null ? `${pct}%` : "—"}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-black text-sm text-gray-900 leading-tight">{subj.subjectName}</span>
            {subj.semester && (
              <span className="text-[10px] font-bold text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
                {subj.semester}
              </span>
            )}
            <StatusChip status={subj.status} />
          </div>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            {isVisible && visibleComps.length > 0 ? (
              <>
                <span className="text-xs text-gray-500 font-medium">
                  <span className={`font-black ${col.text}`}>{totalScored}</span>
                  <span className="text-gray-400"> / {totalMax} marks</span>
                </span>
                <span className="text-gray-200">·</span>
                <span className="text-xs text-gray-400">
                  {visibleComps.length}/{subj.components.length} components
                </span>
              </>
            ) : (
              <span className="text-xs text-gray-400 italic">
                {subj.status === "DRAFT" || subj.status === "NOT_STARTED"
                  ? "Marks not yet released by faculty"
                  : "Awaiting marks entry"}
              </span>
            )}
          </div>
        </div>
        <ChevronDown size={16} className={`text-gray-400 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="border-t border-gray-100 px-5 pb-5 pt-4 bg-gray-50/40">
          {!isVisible ? (
            <div className="flex items-center gap-2.5 py-3 px-4 bg-amber-50 border border-amber-100 rounded-xl">
              <Clock size={14} className="text-amber-400 shrink-0" />
              <p className="text-xs font-semibold text-amber-600">
                Marks are not yet released. You'll see them once faculty submits.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {subj.components.map((comp, idx) => {
                const st = compTypeStyle[comp.type] || compTypeStyle.Assignment;
                const scored = comp.scored !== null && comp.scored !== undefined ? Number(comp.scored) : null;
                const compPct = scored !== null ? Math.round((scored / Number(comp.maxMarks)) * 100) : null;
                const cCol = pctColor(compPct);
                return (
                  <div key={idx} className="bg-white rounded-xl border border-gray-100 px-4 py-3 flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-black shrink-0 ${st.bg} ${st.text}`}>
                      {comp.type?.[0] ?? "?"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-black text-gray-800">{comp.name}</span>
                        <span className="text-xs font-semibold text-gray-400">{comp.type}</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-700 ${scored !== null ? st.bar : "bg-gray-200"}`}
                          style={{ width: scored !== null ? `${compPct}%` : "0%" }} />
                      </div>
                    </div>
                    <div className="text-right shrink-0 min-w-[64px]">
                      {scored !== null ? (
                        <>
                          <p className={`text-base font-black leading-none ${cCol.text}`}>{scored}</p>
                          <p className="text-[10px] text-gray-400 font-medium mt-0.5">/ {comp.maxMarks}</p>
                        </>
                      ) : (
                        <span className="text-sm text-gray-300 font-bold">—</span>
                      )}
                    </div>
                    {compPct !== null && (
                      <span className={`text-[11px] font-black px-2 py-1 rounded-lg min-w-[40px] text-center ${cCol.badge}`}>
                        {compPct}%
                      </span>
                    )}
                  </div>
                );
              })}

              {visibleComps.length === subj.components.length && pct !== null && (
                <div className={`flex items-center justify-between px-4 py-3 rounded-xl border ${col.bg}`}>
                  <span className={`text-xs font-black uppercase tracking-wider ${col.text}`}>Subject Total</span>
                  <div className="flex items-center gap-3">
                    <span className={`text-lg font-black ${col.text}`}>
                      {totalScored} <span className="text-sm font-semibold text-gray-400">/ {totalMax}</span>
                    </span>
                    <span className={`text-sm font-black px-3 py-1 rounded-lg ${col.badge}`}>{pct}%</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {subj.status === "APPROVED" && (
            <div className="mt-3 flex items-start gap-2 px-3 py-2.5 bg-blue-50 border border-blue-100 rounded-xl">
              <Info size={13} className="text-blue-400 shrink-0 mt-0.5" />
              <p className="text-[11px] text-blue-600 font-medium leading-relaxed">
                Marks are finalised and approved by HOD. If you believe there's an error, raise a grievance below.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════ */
export default function StudentInternalMarks() {
  const { open } = useSidebar();
  const navigate = useNavigate();

  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openCards, setOpenCards] = useState({});
  const [showGrievance, setShowGrievance] = useState(false);
  const [grievanceSubject, setGrievanceSubject] = useState("");
  const [grievanceNote, setGrievanceNote] = useState("");
  const [grievanceSent, setGrievanceSent] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }
    fetchMarks();
  }, [navigate]);

  // ── Fetch marks ───────────────────────────────────────────────────────────
  // Backend: GET /api/internal-marks/student/my-marks
  // Returns ResponseDTO { data: [ {subjectName, status, components:[{name,type,maxMarks,marksObtained}]} ] }
  const fetchMarks = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data: resp } = await axios.get("/api/internal-marks/student/my-marks");

      // resp.data is the array from ResponseDTO
      const raw = Array.isArray(resp?.data) ? resp.data : [];

      // Normalise field names: marksObtained → scored, componentName → name, componentType → type
      const normalised = raw.map((subj, si) => ({
        subjectId: subj.subjectId ?? si,          // fallback index as key
        subjectName: subj.subjectName ?? "Unknown",
        status: subj.status ?? "NOT_STARTED",
        semester: subj.semester ?? null,
        components: Array.isArray(subj.components)
          ? subj.components.map(c => ({
            name: c.componentName ?? c.name ?? "Component",
            type: c.componentType ?? c.type ?? "Exam",
            maxMarks: Number(c.maxMarks ?? 0),
            // marksObtained comes as BigDecimal from Java → number/string
            scored: c.marksObtained !== null && c.marksObtained !== undefined
              ? Number(c.marksObtained) : null,
          }))
          : [],
      }));

      setMarks(normalised);
    } catch (err) {
      console.error("fetchMarks error:", err);
      setError(err.response?.data?.message || err.message || "Failed to load marks.");
    } finally {
      setLoading(false);
    }
  };

  const toggleCard = (id) => setOpenCards(prev => ({ ...prev, [id]: !prev[id] }));

  const stats = useMemo(() => {
    const visible = marks.filter(s => s.status === "SUBMITTED" || s.status === "APPROVED");
    const complete = visible.filter(s => s.components.every(c => c.scored !== null));
    const totalScored = complete.reduce((a, s) => a + s.components.reduce((b, c) => b + Number(c.scored), 0), 0);
    const totalMax = complete.reduce((a, s) => a + s.components.reduce((b, c) => b + Number(c.maxMarks), 0), 0);
    const overallPct = totalMax ? Math.round((totalScored / totalMax) * 100) : null;
    return { visible: visible.length, complete: complete.length, totalScored, totalMax, overallPct };
  }, [marks]);

  const releasedCount = marks.filter(s => s.status === "SUBMITTED" || s.status === "APPROVED").length;
  const pendingCount = marks.length - releasedCount;

  const handleGrievanceSubmit = async () => {
    if (!grievanceSubject || !grievanceNote.trim()) return;
    try {
      await axios.post("/api/internal-marks/student/grievance", {
        subjectId: Number(grievanceSubject),
        grievanceNote: grievanceNote,
      });
      setGrievanceSent(true);
    } catch (err) {
      alert(err.response?.data?.message || err.message || "Failed to submit grievance");
    }
  };

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <span className="w-8 h-8 rounded-full border-4 border-indigo-200 border-t-indigo-500 animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Loading marks…</p>
        </div>
      </div>
    );
  }

  /* ── Error ── */
  if (error) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center font-sans">
        <div className="bg-white rounded-2xl border border-rose-200 border-t-4 border-t-rose-500 shadow-sm p-8 text-center max-w-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={22} className="text-rose-400" />
          </div>
          <p className="font-black text-gray-800 text-sm mb-1">Failed to load marks</p>
          <p className="text-xs text-gray-400 mb-4">{error}</p>
          <button onClick={fetchMarks}
            className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 active:scale-95 transition-all">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {/* Header */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200 shadow-sm transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-6 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">My Internal Marks</h1>
            <p className="text-xs text-gray-400 mt-0.5">View your marks · Academic Year 2024–25</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-full px-3 py-1.5">
            <GraduationCap size={12} /> Student View
          </span>
        </div>
      </header>

      <div className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>

        {/* Banner */}
        <div className="w-full px-8 py-8 relative overflow-hidden"
          style={{ background: "linear-gradient(135deg,#4f46e5 0%,#6d5fe6 50%,#7c3aed 100%)" }}>
          <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-40 h-40 rounded-full bg-white/5 pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-3xl font-black text-white tracking-tight">Internal Marks</h2>
              <p className="text-indigo-200 text-sm mt-1.5">Academic Year 2024–25</p>
            </div>
            <div className="flex items-stretch gap-3 flex-wrap">
              {[
                { icon: <BookOpen size={18} />, label: "Subjects", value: marks.length },
                { icon: <CheckCircle size={18} />, label: "Released", value: `${releasedCount}/${marks.length}` },
                { icon: <TrendingUp size={18} />, label: "Overall", value: stats.overallPct !== null ? `${stats.overallPct}%` : "—" },
                { icon: <Star size={18} />, label: "Total Marks", value: stats.totalMax ? `${stats.totalScored}/${stats.totalMax}` : "—" },
              ].map(s => (
                <div key={s.label} className="bg-white/10 border border-white/20 rounded-2xl px-4 py-3 flex items-center gap-3 min-w-[110px]">
                  <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0">{s.icon}</div>
                  <div>
                    <p className="text-[9px] font-bold text-indigo-200 uppercase tracking-widest mb-0.5">{s.label}</p>
                    <p className="text-lg font-black text-white leading-none">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {stats.overallPct !== null && (
            <div className="relative z-10 mt-6">
              <div className="flex justify-between mb-2">
                <span className="text-xs font-semibold text-indigo-200">Overall Performance</span>
                <span className="text-xs font-black text-white">{stats.overallPct}%</span>
              </div>
              <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white rounded-full transition-all duration-700" style={{ width: `${stats.overallPct}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-5 max-w-4xl mx-auto">

          {pendingCount > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 flex items-start gap-3">
              <Clock size={16} className="text-amber-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-black text-amber-700">Marks Pending Release</p>
                <p className="text-sm text-amber-600 mt-0.5">
                  {pendingCount} subject{pendingCount > 1 ? "s are" : " is"} not yet released by faculty.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center">
                <BarChart2 size={15} className="text-indigo-500" />
              </div>
              <div>
                <h3 className="font-black text-sm text-gray-800 uppercase tracking-widest">Internal Marks</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">{marks.length} subjects</p>
              </div>
            </div>
            <span className="text-xs font-bold text-gray-400 bg-white border border-gray-200 rounded-full px-3 py-1.5">
              {releasedCount} of {marks.length} released
            </span>
          </div>

          {marks.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4 border-t-indigo-500 shadow-sm p-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mx-auto mb-4">
                <BarChart2 size={26} className="text-indigo-300" />
              </div>
              <p className="font-bold text-gray-600 text-sm">No marks available yet</p>
              <p className="text-gray-400 text-xs mt-1">Marks will appear once faculty submits them.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {marks.map((subj, i) => (
                <SubjectCard
                  key={subj.subjectId ?? i}
                  subj={subj}
                  isOpen={!!openCards[subj.subjectId ?? i]}
                  onToggle={() => toggleCard(subj.subjectId ?? i)}
                />
              ))}
            </div>
          )}

          {/* Grievance */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <button onClick={() => setShowGrievance(v => !v)}
              className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50/60 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center">
                  <AlertCircle size={15} className="text-rose-400" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-black text-gray-800">Raise a Grievance</p>
                  <p className="text-xs text-gray-400 mt-0.5">Dispute a mark · Only for approved submissions</p>
                </div>
              </div>
              <ChevronDown size={16} className={`text-gray-400 transition-transform duration-300 ${showGrievance ? "rotate-180" : ""}`} />
            </button>

            {showGrievance && (
              <div className="border-t border-gray-100 px-5 pb-5 pt-4 bg-gray-50/40">
                {grievanceSent ? (
                  <div className="flex flex-col items-center py-6 gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center">
                      <CheckCircle size={24} className="text-emerald-500" />
                    </div>
                    <p className="font-black text-gray-800 text-sm">Grievance Submitted</p>
                    <p className="text-xs text-gray-400 text-center max-w-xs">
                      Your grievance has been forwarded to your HOD for review.
                    </p>
                    <button onClick={() => { setGrievanceSent(false); setGrievanceNote(""); setGrievanceSubject(""); }}
                      className="mt-2 text-xs font-bold text-indigo-500 hover:underline">
                      Submit another
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Subject</label>
                      <div className="relative">
                        <select value={grievanceSubject} onChange={e => setGrievanceSubject(e.target.value)}
                          className="w-full appearance-none rounded-xl border-2 px-4 py-2.5 pr-10 text-sm font-semibold bg-white outline-none border-gray-200 text-gray-700 hover:border-gray-300 cursor-pointer">
                          <option value="">Select a subject…</option>
                          {marks.filter(s => s.status === "APPROVED").map((s, i) => (
                            <option key={s.subjectId ?? i} value={s.subjectId ?? i}>{s.subjectName}</option>
                          ))}
                        </select>
                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Your Note</label>
                      <textarea value={grievanceNote} onChange={e => setGrievanceNote(e.target.value)}
                        placeholder="Describe the discrepancy clearly…" rows={3}
                        className="w-full rounded-xl border-2 px-4 py-2.5 text-sm font-medium bg-white outline-none border-gray-200 focus:border-indigo-300 text-gray-700 resize-none" />
                    </div>
                    <button onClick={handleGrievanceSubmit} disabled={!grievanceSubject || !grievanceNote.trim()}
                      className={`self-end inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-sm transition-all active:scale-95
                        ${grievanceSubject && grievanceNote.trim() ? "bg-rose-500 text-white hover:bg-rose-600 shadow-sm" : "bg-gray-100 text-gray-300 cursor-not-allowed"}`}>
                      <AlertCircle size={14} /> Submit Grievance
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-start gap-2.5 px-4 py-3.5 bg-blue-50 border border-blue-100 rounded-2xl">
            <Info size={14} className="text-blue-400 shrink-0 mt-0.5" />
            <p className="text-xs text-blue-600 font-medium leading-relaxed">
              Internal marks are visible only after faculty submits them. Approved marks are final unless a grievance is raised and accepted by the HOD.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}