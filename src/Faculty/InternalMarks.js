import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Check, X, Users, TrendingUp, BookOpen, ChevronDown,
  Filter, Pencil, Send, Save, RotateCcw,
  AlertCircle, FileText, Award, CheckCircle2, RefreshCw,
} from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import axios from "../api/axiosConfig";

// ─── Status meta ──────────────────────────────────────────────────────────────
const STATUS_META = {
  DRAFT:       { label: "Draft",       bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200",  dot: "bg-amber-400"   },
  SUBMITTED:   { label: "Submitted",   bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-200",   dot: "bg-blue-500"    },
  APPROVED:    { label: "Approved",    bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200",dot: "bg-emerald-500" },
  RETURNED:    { label: "Returned",    bg: "bg-rose-50",    text: "text-rose-600",    border: "border-rose-200",   dot: "bg-rose-500"    },
  NOT_STARTED: { label: "Not Started", bg: "bg-gray-50",    text: "text-gray-500",    border: "border-gray-200",   dot: "bg-gray-400"    },
};

const COMP_COLOR = {
  Assignment: "bg-emerald-100 text-emerald-700",
  Quiz:       "bg-amber-100  text-amber-700",
  Exam:       "bg-indigo-100 text-indigo-700",
  Practical:  "bg-purple-100 text-purple-700",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function StatusChip({ status }) {
  const m = STATUS_META[status] || STATUS_META.NOT_STARTED;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border ${m.bg} ${m.text} ${m.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

function FilterBadge({ label, onClear }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-full px-3 py-1.5">
      {label}
      <button onClick={onClear} className="hover:text-indigo-900 ml-0.5"><X size={11} strokeWidth={3} /></button>
    </span>
  );
}

function Spinner({ fullScreen = false }) {
  const inner = (
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      <p className="text-sm font-semibold text-gray-400">Loading…</p>
    </div>
  );
  if (fullScreen) return <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">{inner}</div>;
  return <div className="flex items-center justify-center py-16">{inner}</div>;
}

function Select({ label, value, onChange, options, placeholder, disabled }) {
  return (
    <div className="flex flex-col gap-1.5 flex-1 min-w-0">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</label>
      <div className="relative">
        <select value={value} onChange={e => onChange(e.target.value)} disabled={disabled}
          className={`w-full appearance-none rounded-xl border-2 px-4 py-3 pr-10 text-sm font-semibold bg-white transition-all duration-200 outline-none
            ${disabled ? "border-gray-100 text-gray-300 cursor-not-allowed bg-gray-50"
              : value ? "border-indigo-300 text-gray-900 shadow-sm"
              : "border-gray-200 text-gray-400 hover:border-gray-300 cursor-pointer"}`}>
          <option value="">{placeholder}</option>
          {options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
        </select>
        <ChevronDown size={15} className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${disabled ? "text-gray-200" : "text-gray-400"}`} />
      </div>
    </div>
  );
}

// ─── Normalise marks from backend → all string keys, all string values ────────
// Backend returns: { "2026034": { "13": 45.0 } }
// We need:         { "2026034": { "13": "45" } }  so inputs show correctly
function normaliseMarks(raw) {
  const norm = {};
  if (!raw || typeof raw !== "object") return norm;
  for (const [sid, compMap] of Object.entries(raw)) {
    norm[String(sid)] = {};
    if (compMap && typeof compMap === "object") {
      for (const [cid, val] of Object.entries(compMap)) {
        // Convert null → "", numbers/strings → string digits
        norm[String(sid)][String(cid)] =
          val === null || val === undefined ? "" : String(val);
      }
    }
  }
  return norm;
}

// ─────────────────────────────────────────────────────────────────────────────
export default function FacultyInternalMarks() {
  const { open } = useSidebar();

  const [subjects, setSubjects]                   = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedDivision, setSelectedDivision]   = useState("");
  const [submission, setSubmission]               = useState(null);
  const [students, setStudents]                   = useState([]);
  const [marksMap, setMarksMap]                   = useState({});

  const [loadingSubjects, setLoadingSubjects]     = useState(true);
  const [loadingStudents, setLoadingStudents]     = useState(false);
  const [saving, setSaving]                       = useState(false);
  const [toast, setToast]                         = useState(null);

  // ── Derived ───────────────────────────────────────────────────────────────
  const selectedSubject = useMemo(
    () => subjects.find(s => String(s.subjectId) === selectedSubjectId) || null,
    [subjects, selectedSubjectId]
  );

  const divisionOptions = useMemo(
    () => (selectedSubject?.divisions ?? []),
    [selectedSubject]
  );

  const filterApplied = !!(selectedSubjectId && selectedDivision);

  // ── Toast ─────────────────────────────────────────────────────────────────
  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Fetch subjects ────────────────────────────────────────────────────────
  const fetchSubjects = useCallback(async () => {
    setLoadingSubjects(true);
    try {
      const { data } = await axios.get("/api/faculty/internal-marks/my-subjects");
      const list = Array.isArray(data?.data) ? data.data : [];
      setSubjects(list.map(s => ({
        ...s,
        components: Array.isArray(s.components) ? s.components : [],
        divisions:  Array.isArray(s.divisions)  ? s.divisions  : [],
      })));
    } catch (err) {
      console.error("fetchSubjects:", err);
      showToast("error", "Failed to load subjects.");
    } finally {
      setLoadingSubjects(false);
    }
  }, []);

  useEffect(() => { fetchSubjects(); }, [fetchSubjects]);

  // ── Core: load students + marks for current subject+division ──────────────
  // Returns parsed payload so both the auto-effect and handleRetrieveDraft
  // can share the exact same logic.
  const loadStudentsAndMarks = useCallback(async (subjectId, division) => {
    const { data } = await axios.get("/api/faculty/internal-marks/students", {
      params: { subjectId, division },
    });
    const payload = data?.data || {};

    const studentList = Array.isArray(payload.students) ? payload.students : [];
    const normMarks   = normaliseMarks(payload.marks);
    const sub         = payload.submission || null;

    // Debug log — remove after confirming it works
    console.log("[loadStudentsAndMarks] raw marks:", payload.marks);
    console.log("[loadStudentsAndMarks] normalised:", normMarks);

    return { studentList, normMarks, sub };
  }, []);

  // ── Auto-load when filter changes ─────────────────────────────────────────
  useEffect(() => {
    if (!filterApplied) return;
    let cancelled = false;

    (async () => {
      setLoadingStudents(true);
      setStudents([]);
      setMarksMap({});
      setSubmission(null);
      try {
        const { studentList, normMarks, sub } = await loadStudentsAndMarks(
          selectedSubjectId, selectedDivision
        );
        if (!cancelled) {
          setStudents(studentList);
          setMarksMap(normMarks);
          setSubmission(sub);
        }
      } catch (err) {
        console.error("auto-load students:", err);
        if (!cancelled) showToast("error", "Failed to load students.");
      } finally {
        if (!cancelled) setLoadingStudents(false);
      }
    })();
    return () => { cancelled = true; };
  }, [selectedSubjectId, selectedDivision, filterApplied, loadStudentsAndMarks]);

  // ── Retrieve Draft ────────────────────────────────────────────────────────
  const handleRetrieveDraft = async () => {
    if (!filterApplied) return;
    setLoadingStudents(true);
    try {
      const { studentList, normMarks, sub } = await loadStudentsAndMarks(
        selectedSubjectId, selectedDivision
      );
      setStudents(studentList);
      setMarksMap(normMarks);    // ← this is the key fix: fresh normalised marks
      setSubmission(sub);
      showToast("success", "Draft retrieved successfully.");
    } catch (err) {
      console.error("retrieveDraft:", err);
      showToast("error", "Failed to retrieve draft.");
    } finally {
      setLoadingStudents(false);
    }
  };

  // ── Filter handlers ───────────────────────────────────────────────────────
  const handleSubjectChange = v => {
    setSelectedSubjectId(v);
    setSelectedDivision("");
    setStudents([]); setMarksMap({}); setSubmission(null);
  };
  const handleDivisionChange = v => {
    setSelectedDivision(v);
    setStudents([]); setMarksMap({}); setSubmission(null);
  };
  const clearAll = () => {
    setSelectedSubjectId(""); setSelectedDivision("");
    setStudents([]); setMarksMap({}); setSubmission(null);
  };

  // ── Mark helpers ──────────────────────────────────────────────────────────
  const getMarkVal = (studentId, compId) => {
    const v = marksMap[String(studentId)]?.[String(compId)];
    return (v === undefined || v === null) ? "" : String(v);
  };

  const setMark = (studentId, compId, rawVal, maxMarks) => {
    const cleaned = rawVal.replace(/\D/g, "");
    const value   = cleaned === "" ? "" : String(Math.min(Number(cleaned), maxMarks));
    const sid = String(studentId), cid = String(compId);
    setMarksMap(prev => ({ ...prev, [sid]: { ...(prev[sid] || {}), [cid]: value } }));
  };

  // ── Computed rows ─────────────────────────────────────────────────────────
  const studentRows = useMemo(() => {
    if (!selectedSubject?.components?.length) return [];
    return students.map(s => {
      const compVals = selectedSubject.components.map(c => {
        const v = marksMap[String(s.id)]?.[String(c.id)];
        return (v === "" || v === undefined || v === null) ? null : Number(v);
      });
      const filled = compVals.filter(m => m !== null).length;
      const total  = compVals.reduce((a, m) => a + (m || 0), 0);
      const maxTot = selectedSubject.components.reduce((a, c) => a + c.maxMarks, 0);
      const pct    = maxTot && filled === selectedSubject.components.length
        ? Math.round((total / maxTot) * 100) : null;
      return { ...s, compVals, filled, total, maxTotal: maxTot, pct };
    });
  }, [students, marksMap, selectedSubject]);

  const allFilled   = filterApplied && studentRows.length > 0 && selectedSubject
    && studentRows.every(s => s.filled === selectedSubject.components.length);
  const filledCount = selectedSubject
    ? studentRows.filter(s => s.filled === selectedSubject.components.length).length : 0;
  const validPct    = studentRows.filter(s => s.pct !== null);
  const avgPct      = validPct.length
    ? Math.round(validPct.reduce((a, s) => a + s.pct, 0) / validPct.length) : 0;
  const currentStatus = submission?.status || "NOT_STARTED";
  const canEdit = ["NOT_STARTED", "DRAFT", "RETURNED"].includes(currentStatus);

  // ── Save draft ────────────────────────────────────────────────────────────
  const handleSaveDraft = async () => {
    if (!filterApplied || saving) return;
    setSaving(true);
    try {
      const { data } = await axios.post("/api/faculty/internal-marks/save-draft", {
        subjectId: Number(selectedSubjectId),
        division:  selectedDivision,
        marks:     marksMap,
      });
      const sub = data?.data?.submission || null;
      if (sub?.id) setSubmission(sub);
      showToast("success", "Draft saved successfully.");
    } catch (err) {
      console.error("saveDraft:", err);
      showToast("error", "Failed to save draft.");
    } finally { setSaving(false); }
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!filterApplied || !allFilled || saving) return;
    setSaving(true);
    try {
      await axios.post("/api/faculty/internal-marks/submit", {
        subjectId: Number(selectedSubjectId),
        division:  selectedDivision,
        marks:     marksMap,
      });
      setSubmission(prev => ({ ...prev, status: "SUBMITTED" }));
      showToast("success", "Marks submitted to HOD!");
    } catch (err) {
      console.error("submit:", err);
      showToast("error", "Failed to submit marks.");
    } finally { setSaving(false); }
  };

  // ─────────────────────────────────────────────────────────────────────────
  if (loadingSubjects) return <Spinner fullScreen />;

  const subjectOptions = subjects.map(s => ({
    value: String(s.subjectId),
    label: `${s.subjectName}${s.semester ? ` (${s.semester})` : ""}`,
  }));

  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-lg border text-sm font-bold transition-all
          ${toast.type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-rose-50 border-rose-200 text-rose-700"}`}>
          {toast.type === "success" ? <Check size={15} strokeWidth={3} /> : <AlertCircle size={15} />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200 shadow-sm transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-6 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Internal Marks Entry</h1>
            <p className="text-xs text-gray-400 mt-0.5">Enter and submit student marks for HOD approval</p>
          </div>
          <div className="flex items-center gap-2">
            {filterApplied && <StatusChip status={currentStatus} />}
            {currentStatus === "RETURNED" && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-rose-50 text-rose-500 border border-rose-200 rounded-full px-3 py-1.5">
                <AlertCircle size={12} /> Correction Needed
              </span>
            )}
          </div>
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
              <h2 className="text-4xl font-black text-white tracking-tight">Internal Marks</h2>
              <p className="text-indigo-200 text-sm mt-1.5">Academic Year 2024–25</p>
            </div>
            <div className="flex items-stretch gap-3 flex-wrap">
              {[
                { icon: <Users size={20} />,      label: "Students",  value: filterApplied ? studentRows.length : "—" },
                { icon: <Pencil size={20} />,     label: "Filled",    value: filterApplied ? `${filledCount}/${studentRows.length}` : "—" },
                { icon: <TrendingUp size={20} />, label: "Avg Score", value: filterApplied && avgPct ? `${avgPct}%` : "—" },
                { icon: <BookOpen size={20} />,   label: "Subject",   value: selectedSubject?.subjectName ?? "—" },
              ].map(s => (
                <div key={s.label} className="bg-white/10 border border-white/20 rounded-2xl px-4 py-3.5 flex items-center gap-3 min-w-[120px]">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0">{s.icon}</div>
                  <div>
                    <p className="text-[9px] font-bold text-indigo-200 uppercase tracking-widest mb-0.5">{s.label}</p>
                    <p className="text-xl font-black text-white leading-none truncate max-w-[110px]">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative z-10 mt-6">
            <div className="flex justify-between mb-2">
              <span className="text-xs font-semibold text-indigo-200">Marks Entry Progress</span>
              <span className="text-xs font-black text-white">
                {filterApplied ? `${filledCount}/${studentRows.length} filled` : "Select Subject & Division"}
              </span>
            </div>
            <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full transition-all duration-700"
                style={{ width: filterApplied && studentRows.length ? `${(filledCount / studentRows.length) * 100}%` : "0%" }} />
            </div>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-5">

          {/* Returned alert */}
          {currentStatus === "RETURNED" && submission?.returnNote && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl px-5 py-4 flex items-start gap-3">
              <RotateCcw size={17} className="text-rose-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-black text-rose-700">Returned for Correction</p>
                <p className="text-sm text-rose-600 mt-1">{submission.returnNote}</p>
              </div>
            </div>
          )}

          {/* ── FILTER CARD ── */}
          <div className="bg-white rounded-3xl border border-gray-200 border-t-4 border-t-indigo-500 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <Filter size={15} className="text-indigo-500" />
                </div>
                <div>
                  <h3 className="font-black text-sm tracking-widest text-gray-700 uppercase">Select Class &amp; Subject</h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">Subject → Division</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {selectedSubjectId && (
                  <FilterBadge label={selectedSubject?.subjectName || selectedSubjectId} onClear={clearAll} />
                )}
                {selectedDivision && (
                  <FilterBadge label={`Div ${selectedDivision}`}
                    onClear={() => { setSelectedDivision(""); setStudents([]); setMarksMap({}); setSubmission(null); }} />
                )}
                {(selectedSubjectId || selectedDivision) && (
                  <button onClick={clearAll} className="text-xs font-bold text-gray-400 hover:text-rose-500 px-2 py-1 rounded-lg hover:bg-rose-50">
                    Clear All
                  </button>
                )}
              </div>
            </div>

            <div className="p-6">
              <div className="flex gap-4 flex-wrap sm:flex-nowrap mb-4">
                <Select label="Subject" value={selectedSubjectId} onChange={handleSubjectChange}
                  placeholder="Select Subject" options={subjectOptions} />
                <Select label="Division" value={selectedDivision} onChange={handleDivisionChange}
                  placeholder={selectedSubjectId ? "Select Division" : "Select subject first"}
                  disabled={!selectedSubjectId} options={divisionOptions} />
                <div className="flex flex-col gap-1.5 justify-end shrink-0">
                  <label className="text-[10px] text-transparent select-none uppercase tracking-widest">x</label>
                  <button disabled={!filterApplied}
                    className={`h-[46px] px-7 rounded-xl font-black text-sm transition-all duration-200
                      ${filterApplied ? "bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95" : "bg-gray-100 text-gray-300 cursor-not-allowed"}`}>
                    {filterApplied ? "✓ Applied" : "Apply"}
                  </button>
                </div>
              </div>

              {/* Component preview */}
              {selectedSubject && selectedSubject.components.length > 0 && (
                <div className="mb-4 p-4 bg-indigo-50/60 border border-indigo-100 rounded-2xl">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">
                    Mark Components for {selectedSubject.subjectName}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedSubject.components.map(c => (
                      <span key={c.id}
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border
                          ${COMP_COLOR[c.type] || "bg-gray-100 text-gray-600 border-gray-200"} border-current/20`}>
                        <span className="font-black">{c.name}</span>
                        <span className="opacity-60">· {c.type} · {c.maxMarks}M</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedSubject && selectedSubject.components.length === 0 && (
                <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3">
                  <AlertCircle size={16} className="text-amber-500 shrink-0" />
                  <p className="text-sm font-bold text-amber-700">
                    No mark components configured for this subject. Ask admin to set them up.
                  </p>
                </div>
              )}

              {/* Step indicator */}
              <div className="mt-2 flex items-center flex-wrap gap-y-2">
                {[
                  { step: 1, label: "Subject",    done: !!selectedSubjectId },
                  { step: 2, label: "Division",   done: !!selectedDivision },
                  { step: 3, label: "Components", done: !!selectedSubject && selectedSubject.components.length > 0 },
                  { step: 4, label: "Students",   done: filterApplied && !loadingStudents && studentRows.length > 0 },
                ].map((s, i, arr) => (
                  <div key={s.step} className="flex items-center">
                    <div className="flex flex-col items-center gap-1">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all duration-300
                        ${s.done ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-gray-200 text-gray-300"}`}>
                        {s.done ? <Check size={13} strokeWidth={3} /> : s.step}
                      </div>
                      <span className={`text-[10px] font-bold transition-colors ${s.done ? "text-indigo-600" : "text-gray-300"}`}>{s.label}</span>
                    </div>
                    {i < arr.length - 1 && (
                      <div className={`h-[2px] w-10 sm:w-16 mx-1 mb-4 rounded transition-all duration-300
                        ${s.done && arr[i + 1].done ? "bg-indigo-400" : s.done ? "bg-indigo-200" : "bg-gray-100"}`} />
                    )}
                  </div>
                ))}
                {filterApplied && !loadingStudents && studentRows.length > 0 && (
                  <div className="ml-4 mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
                    <Check size={11} strokeWidth={3} /> {studentRows.length} students loaded
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Mark structure card ── */}
          {filterApplied && selectedSubject && selectedSubject.components.length > 0 && (
            <div className="bg-white rounded-3xl border border-gray-200 border-t-4 border-t-blue-400 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                  <h3 className="font-black text-sm tracking-widest text-gray-700 uppercase">
                    {selectedSubject.subjectName} — Mark Structure
                  </h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 font-medium">
                    Total: <strong className="text-gray-700">
                      {selectedSubject.components.reduce((a, c) => a + c.maxMarks, 0)} marks
                    </strong>
                  </span>
                  {submission?.id && canEdit && (
                    <button onClick={handleRetrieveDraft} disabled={loadingStudents}
                      className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border-2 border-indigo-200 text-indigo-600 hover:bg-indigo-50 active:scale-95 transition-all disabled:opacity-50">
                      <RefreshCw size={12} className={loadingStudents ? "animate-spin" : ""} />
                      Retrieve Draft
                    </button>
                  )}
                </div>
              </div>
              <div className="p-5 flex flex-wrap gap-3">
                {selectedSubject.components.map(c => (
                  <div key={c.id} className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3">
                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black ${COMP_COLOR[c.type] || "bg-gray-100 text-gray-600"}`}>
                      {c.type?.[0] ?? "?"}
                    </span>
                    <div>
                      <p className="text-sm font-black text-gray-800 leading-none">{c.name}</p>
                      <p className="text-[10px] text-gray-400 font-medium mt-0.5">
                        {c.type} · max <strong className="text-gray-600">{c.maxMarks}</strong>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Marks entry table ── */}
          <div className="bg-white rounded-3xl border border-gray-200 border-t-4 border-t-emerald-500 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <h3 className="font-black text-sm tracking-widest text-gray-700 uppercase">
                  Enter Marks
                  {filterApplied && selectedSubject && (
                    <span className="ml-2 text-xs font-bold text-gray-400 normal-case tracking-normal">
                      — {selectedSubject.subjectName} · Div {selectedDivision}
                    </span>
                  )}
                </h3>
              </div>
              {filterApplied && studentRows.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-full px-3 py-1.5">
                    <Pencil size={11} /> {filledCount}/{studentRows.length} filled
                  </span>
                  <span className="text-sm text-gray-400 font-semibold">{studentRows.length} Total</span>
                </div>
              )}
            </div>

            {!filterApplied ? (
              <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                <div className="w-20 h-20 rounded-3xl bg-indigo-50 flex items-center justify-center mb-5 border border-indigo-100">
                  <FileText size={32} className="text-indigo-300" />
                </div>
                <p className="font-black text-gray-700 text-lg mb-2">No Students Loaded</p>
                <p className="text-gray-400 text-sm max-w-xs leading-relaxed">
                  Select <strong className="text-gray-600">Subject → Division</strong> above to load students.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  {[
                    { label: "Subject",     done: !!selectedSubjectId },
                    { label: "Division",    done: !!selectedDivision },
                    { label: "Enter Marks", done: false },
                    { label: "Submit",      done: false },
                  ].map((s, i) => (
                    <div key={s.label} className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-3 py-1.5 rounded-full border
                        ${s.done ? "bg-emerald-50 text-emerald-600 border-emerald-200 line-through" : "bg-gray-50 text-gray-300 border-gray-100"}`}>
                        {s.label}
                      </span>
                      {i < 3 && <span className="text-gray-300 text-xs font-bold">→</span>}
                    </div>
                  ))}
                </div>
              </div>

            ) : loadingStudents ? (
              <Spinner />

            ) : selectedSubject?.components.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                <AlertCircle size={32} className="text-amber-300 mb-3" />
                <p className="font-black text-gray-600 text-base mb-1">No mark components configured</p>
                <p className="text-gray-400 text-sm">Ask admin to add components for {selectedSubject?.subjectName}.</p>
              </div>

            ) : studentRows.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <p className="font-black text-gray-500 text-base">No students found for this class &amp; division.</p>
              </div>

            ) : (
              <>
                {!canEdit && (
                  <div className="mx-6 mt-4 flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-2xl px-5 py-3">
                    <AlertCircle size={16} className="text-blue-500 shrink-0" />
                    <p className="text-sm font-bold text-blue-700">
                      {currentStatus === "SUBMITTED"
                        ? "Marks submitted — awaiting HOD approval. Editing locked."
                        : "Marks approved by HOD. No further edits allowed."}
                    </p>
                  </div>
                )}

                {/* Table header */}
                <div className="grid px-6 py-3 mt-3 bg-gray-50 border-b border-gray-100 text-[11px] font-black text-gray-400 uppercase tracking-widest"
                  style={{ gridTemplateColumns: `56px 1fr ${selectedSubject.components.map(() => "100px").join(" ")} 90px 80px` }}>
                  <div>Roll</div>
                  <div>Student</div>
                  {selectedSubject.components.map(c => (
                    <div key={c.id} className="text-center">
                      {c.name}<br />
                      <span className="text-gray-300 normal-case font-medium">/{c.maxMarks}</span>
                    </div>
                  ))}
                  <div className="text-center">Total</div>
                  <div className="text-center">%</div>
                </div>

                {/* Student rows */}
                {studentRows.map(s => (
                  <div key={s.id}
                    className={`grid px-6 py-4 items-center border-b border-gray-100 last:border-0 transition-colors
                      ${s.filled === selectedSubject.components.length ? "hover:bg-gray-50/60" : "bg-amber-50/20 hover:bg-amber-50/30"}`}
                    style={{ gridTemplateColumns: `56px 1fr ${selectedSubject.components.map(() => "100px").join(" ")} 90px 80px` }}>

                    <div>
                      <span className="inline-flex w-10 h-10 rounded-xl bg-gray-100 items-center justify-center text-xs font-black text-gray-600">
                        {s.rollNo ?? s.id}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {s.avatar
                        ? <img src={s.avatar} alt="" className="w-10 h-10 rounded-xl object-cover ring-2 ring-white shadow-sm" />
                        : <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${s.avatarBg || "bg-indigo-100 text-indigo-600"}`}>
                            {s.initials || s.name?.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?"}
                          </div>
                      }
                      <div>
                        <p className="font-bold text-sm text-gray-900">{s.name}</p>
                        <p className="text-xs text-gray-400 font-medium">{s.rollNo}</p>
                      </div>
                    </div>

                    {selectedSubject.components.map(c => {
                      const val = getMarkVal(s.id, c.id);
                      const num = val === "" ? null : Number(val);
                      const pct = num !== null ? num / c.maxMarks : null;
                      return (
                        <div key={c.id} className="flex justify-center">
                          {canEdit ? (
                            <input type="text" inputMode="numeric" value={val} placeholder="—"
                              onChange={e => setMark(s.id, c.id, e.target.value, c.maxMarks)}
                              className={`w-16 h-10 text-center rounded-xl border-2 text-sm font-black outline-none transition-all
                                ${val === ""  ? "border-gray-200 text-gray-400 focus:border-indigo-400"
                                : pct >= 0.8 ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                                : pct >= 0.5 ? "border-amber-300 bg-amber-50 text-amber-700"
                                :              "border-rose-300 bg-rose-50 text-rose-700"}`} />
                          ) : (
                            <span className={`text-sm font-black
                              ${num === null ? "text-gray-300" : pct >= 0.8 ? "text-emerald-600" : pct >= 0.5 ? "text-amber-600" : "text-rose-600"}`}>
                              {num ?? "—"}
                            </span>
                          )}
                        </div>
                      );
                    })}

                    <div className="text-center">
                      {s.filled > 0 ? (
                        <span className={`text-sm font-black ${s.filled < selectedSubject.components.length ? "text-gray-400" : "text-gray-800"}`}>
                          {s.total}
                          {s.filled < selectedSubject.components.length && (
                            <span className="text-[10px] text-amber-500 block">partial</span>
                          )}
                        </span>
                      ) : <span className="text-gray-300 text-sm">—</span>}
                    </div>

                    <div className="text-center">
                      {s.pct !== null ? (
                        <span className={`text-sm font-black px-2 py-1 rounded-lg
                          ${s.pct >= 75 ? "text-emerald-700 bg-emerald-50" : s.pct >= 50 ? "text-amber-700 bg-amber-50" : "text-rose-700 bg-rose-50"}`}>
                          {s.pct}%
                        </span>
                      ) : <span className="text-gray-300 text-sm">—</span>}
                    </div>
                  </div>
                ))}

                {/* Footer */}
                <div className="px-6 py-5 border-t border-gray-100 bg-gray-50 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-400 font-medium">
                      {filledCount} of {studentRows.length} filled ·{" "}
                      <span className="font-bold text-gray-600">{selectedSubject?.subjectName}</span>
                    </p>
                    {!allFilled && canEdit && (
                      <p className="text-xs text-amber-500 font-medium mt-0.5">⚠ Fill all marks before submitting.</p>
                    )}
                  </div>

                  {canEdit && (
                    <div className="flex items-center gap-3 flex-wrap">
                      {submission?.id && (
                        <button onClick={handleRetrieveDraft} disabled={loadingStudents}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-black text-sm hover:bg-gray-50 active:scale-95 transition-all disabled:opacity-50">
                          <RefreshCw size={14} className={loadingStudents ? "animate-spin" : ""} />
                          Retrieve Draft
                        </button>
                      )}
                      <button onClick={handleSaveDraft} disabled={saving}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-indigo-200 text-indigo-600 font-black text-sm hover:bg-indigo-50 active:scale-95 transition-all disabled:opacity-50">
                        <Save size={15} /> {saving ? "Saving…" : "Save Draft"}
                      </button>
                      <button onClick={handleSubmit} disabled={!allFilled || saving}
                        className={`inline-flex items-center gap-2 px-7 py-3 rounded-xl font-black text-sm transition-all active:scale-95
                          ${allFilled && !saving ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm" : "bg-gray-100 text-gray-300 cursor-not-allowed"}`}>
                        <Send size={15} /> {saving ? "Submitting…" : "Submit to HOD"}
                      </button>
                    </div>
                  )}

                  {currentStatus === "SUBMITTED" && (
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 bg-blue-50 border border-blue-200 rounded-xl px-5 py-3">
                      <CheckCircle2 size={15} /> Submitted — Awaiting HOD Approval
                    </span>
                  )}
                  {currentStatus === "APPROVED" && (
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-3">
                      <Award size={15} /> Approved by HOD
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}