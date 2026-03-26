import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Check, X, Users, TrendingUp, BookOpen, ChevronDown, Filter,
  Calendar, Clock, Download, RefreshCw, AlertCircle,
  CheckCircle2, XCircle, BarChart2, Search, Layers,
  Lock, Unlock, FileText, AlertTriangle, Eye,
} from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import * as facultyApi from "../api/facultyApi";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const DAYS = ["SUNDAY","MONDAY","TUESDAY","WEDNESDAY","THURSDAY","FRIDAY","SATURDAY"];
const todayDayName = () => DAYS[new Date().getDay()];
const todayISO     = () => new Date().toISOString().split("T")[0];
const currentMonth = () => new Date().toISOString().slice(0,7); // YYYY-MM

const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
};

const monthLabel = (ym) => {
  if (!ym) return "";
  const [y, m] = ym.split("-");
  return new Date(y, m-1, 1).toLocaleDateString("en-IN", { month:"long", year:"numeric" });
};

const daysInMonth = (ym) => {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m, 0).getDate();
};

// ─── PDF Generator ────────────────────────────────────────────────────────────
function generateAttendancePDF({ title, subtitle, columns, rows, stats, footer }) {
  const win = window.open("", "_blank");
  if (!win) { alert("Allow popups to download PDF"); return; }

  const thead = columns.map(c => `<th style="padding:7px 10px;border:1px solid #000;background:#000;color:#fff;font-size:11px">${c}</th>`).join("");
  const tbody = rows.map((row, i) =>
    `<tr style="background:${i%2===0?"#fff":"#f7f7f7"}">
      ${row.map(cell => `<td style="padding:6px 10px;border:1px solid #000;font-size:11px">${cell ?? "—"}</td>`).join("")}
    </tr>`
  ).join("");

  const statsHtml = stats ? `
    <div style="display:flex;gap:32px;margin-bottom:14px;font-size:12px">
      ${Object.entries(stats).map(([k,v]) => `<span><strong>${k}:</strong> ${v}</span>`).join("")}
    </div>` : "";

  win.document.write(`<!DOCTYPE html><html><head>
    <meta charset="UTF-8"><title>${title}</title>
    <style>
      body { font-family:Arial,sans-serif; margin:24px; color:#000; font-size:12px; }
      h2   { text-align:center; font-size:17px; margin-bottom:4px; }
      .sub { text-align:center; color:#444; font-size:11px; margin-bottom:14px; }
      table { width:100%; border-collapse:collapse; border:2px solid #000; }
      @media print { .no-print { display:none; } }
    </style></head><body>
    <h2>${title}</h2>
    <div class="sub">${subtitle || ""}</div>
    ${statsHtml}
    <table><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table>
    <div style="margin-top:16px;font-size:10px;color:#666;text-align:right">
      ${footer || ""} &nbsp;|&nbsp; Generated: ${new Date().toLocaleString("en-IN")}
    </div>
    <script>window.onload=()=>{ window.print(); }</script>
  </body></html>`);
  win.document.close();
}

// ─── Small reusable pieces ────────────────────────────────────────────────────
function Spinner({ size = "md" }) {
  const s = size === "sm" ? "w-5 h-5 border-2" : "w-9 h-9 border-4";
  return <div className={`${s} rounded-full border-indigo-200 border-t-indigo-600 animate-spin`} />;
}

function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, [onDone]);
  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl border text-sm font-bold animate-in
      ${type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-rose-50 border-rose-200 text-rose-700"}`}>
      {type === "success" ? <CheckCircle2 size={16}/> : <AlertCircle size={16}/>}
      {msg}
    </div>
  );
}

function Label({ children }) {
  return <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{children}</label>;
}

function SelectBox({ value, onChange, children, disabled }) {
  return (
    <div className="relative">
      <select value={value} onChange={e => onChange(e.target.value)} disabled={disabled}
        className={`w-full appearance-none rounded-xl border-2 px-4 py-2.5 pr-10 text-sm font-semibold outline-none transition-all cursor-pointer
          ${disabled ? "border-gray-100 bg-gray-50 text-gray-300" : value ? "border-indigo-300 text-gray-900 bg-white shadow-sm" : "border-gray-200 text-gray-400 bg-white hover:border-gray-300"}`}>
        {children}
      </select>
      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
    </div>
  );
}

function StatCard({ label, value, icon, bg, text, border }) {
  return (
    <div className={`${bg} border ${border} rounded-2xl px-5 py-4 flex items-center gap-3`}>
      <div className={`w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 ${text}`}>{icon}</div>
      <div>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">{label}</p>
        <p className={`text-2xl font-black leading-tight ${text}`}>{value}</p>
      </div>
    </div>
  );
}

// ── Tabs ──────────────────────────────────────────────────────────────────────
const TABS = [
  { id:"mark",    label:"Mark Attendance", icon:<Check size={14}/> },
  { id:"history", label:"History",         icon:<Calendar size={14}/> },
  { id:"daily",   label:"Daily View",      icon:<Eye size={14}/> },
  { id:"low",     label:"Low Attendance",  icon:<AlertTriangle size={14}/> },
];

function TabBar({ active, onChange }) {
  return (
    <div className="flex flex-wrap gap-1 bg-gray-100 rounded-2xl p-1 w-fit">
      {TABS.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all duration-200
            ${active === t.id ? "bg-white text-indigo-700 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
          {t.icon}{t.label}
        </button>
      ))}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
export default function FacultyAttendance() {
  const { open } = useSidebar();
  const [tab, setTab] = useState("mark");
  const [toast, setToast] = useState(null);

  // ── MARK tab ──────────────────────────────────────────────────────────────
  const [todaySubjects,    setTodaySubjects]    = useState([]);
  const [subjectsLoading,  setSubjectsLoading]  = useState(true);
  const [selectedSubject,  setSelectedSubject]  = useState(null);
  const [students,         setStudents]         = useState([]);
  const [studentsLoading,  setStudentsLoading]  = useState(false);
  const [saving,           setSaving]           = useState(false);
  const [overrides,        setOverrides]        = useState(new Set());
  const [markSearch,       setMarkSearch]       = useState("");

  // ── HISTORY tab ───────────────────────────────────────────────────────────
  const [histRecs,     setHistRecs]     = useState([]);
  const [histStats,    setHistStats]    = useState({ totalRecords:0, present:0, absent:0, attendanceRate:0 });
  const [histLoading,  setHistLoading]  = useState(false);
  const [hSubject,     setHSubject]     = useState("");
  const [hFrom,        setHFrom]        = useState("");
  const [hTo,          setHTo]          = useState("");
  const [hStatus,      setHStatus]      = useState("");
  const [hMonth,       setHMonth]       = useState("");
  const [hStudent,     setHStudent]     = useState("");
  const [hSearch,      setHSearch]      = useState("");

  // ── DAILY tab ─────────────────────────────────────────────────────────────
  const [dailySubject,  setDailySubject]  = useState("");
  const [dailyDate,     setDailyDate]     = useState(todayISO());
  const [dailyData,     setDailyData]     = useState(null);
  const [dailyLoading,  setDailyLoading]  = useState(false);

  // ── LOW ATTENDANCE tab ────────────────────────────────────────────────────
  const [lowSubject,    setLowSubject]    = useState("");
  const [lowThreshold,  setLowThreshold]  = useState(75);
  const [lowData,       setLowData]       = useState([]);
  const [lowLoading,    setLowLoading]    = useState(false);
  const [lowSearch,     setLowSearch]     = useState("");

  // ── Monthly modal ─────────────────────────────────────────────────────────
  const [monthlyModal,  setMonthlyModal]  = useState(null); // { student, subject }
  const [monthlyMonth,  setMonthlyMonth]  = useState(currentMonth());
  const [monthlyData,   setMonthlyData]   = useState(null);
  const [monthlyLoading,setMonthlyLoading]= useState(false);

  // ── All subjects (for selects) ────────────────────────────────────────────
  const [allSubjects, setAllSubjects] = useState([]);

  const showToast = (type, msg) => setToast({ type, msg });

  // ─── Load today subjects on mount ─────────────────────────────────────────
  useEffect(() => {
    (async () => {
      setSubjectsLoading(true);
      try {
        let list = [];
        if (facultyApi.getTodaySubjects) {
          const res = await facultyApi.getTodaySubjects();
          list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        } else {
          const res = await facultyApi.getFacultySubjects();
          list = (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [])
            .map(s => ({ ...s, hasLectureToday: true, attendanceTakenToday: false }));
        }
        setTodaySubjects(list);
        setAllSubjects(list);
      } catch (err) {
        console.error(err);
        showToast("error", "Failed to load subjects");
      } finally {
        setSubjectsLoading(false);
      }
    })();
  }, []);

  // ─── Load students for selected subject ───────────────────────────────────
  const loadStudents = useCallback(async (sub) => {
    setStudentsLoading(true);
    setStudents([]);
    try {
      const res = await facultyApi.getStudentsForSubject(sub.subjectId);
      const raw = res?.data ?? res;
      const list = Array.isArray(raw) ? raw : [];

      // Pre-fill today's existing attendance
      let existing = {};
      try {
        const existRes = await facultyApi.getAttendanceByDate(sub.subjectId, todayISO());
        const existRaw = existRes?.data ?? existRes;
        (Array.isArray(existRaw) ? existRaw : []).forEach(r => {
          existing[r.studentId] = r.attendanceStatus;
        });
      } catch {}

      setStudents(list.map(s => ({
        id:               s.studentId,
        rollNo:           s.rollNo ?? s.roll_no,
        name:             s.studentName ?? `${s.firstName ?? ""} ${s.lastName ?? ""}`.trim(),
        enrollmentNumber: s.enrollmentNumber ?? s.enrollmentNo,
        phone:            s.phone,
        present:          existing[s.studentId] === "PRESENT",
        alreadySaved:     !!existing[s.studentId],
      })));
    } catch (err) {
      console.error(err);
      showToast("error", "Failed to load students");
    } finally {
      setStudentsLoading(false);
    }
  }, []);

  const handleSubjectSelect = (sub) => {
    if (!canTakeAttendance(sub)) return;
    setSelectedSubject(sub);
    setMarkSearch("");
    loadStudents(sub);
  };

  const mark    = (idx, val) => setStudents(p => { const n=[...p]; n[idx]={...n[idx],present:val}; return n; });
  const markAll = (val)      => setStudents(p => p.map(s => ({ ...s, present: val })));
  const canTakeAttendance = (sub) => sub.hasLectureToday || overrides.has(sub.subjectId);

  const toggleOverride = (subjectId) =>
    setOverrides(prev => { const n=new Set(prev); n.has(subjectId)?n.delete(subjectId):n.add(subjectId); return n; });

  const filteredStudents = useMemo(() => {
    const q = markSearch.toLowerCase();
    return q ? students.filter(s =>
      s.name?.toLowerCase().includes(q) ||
      s.enrollmentNumber?.toLowerCase().includes(q) ||
      String(s.rollNo ?? "").includes(q)
    ) : students;
  }, [students, markSearch]);

  const presentCount   = students.filter(s => s.present).length;
  const absentCount    = students.length - presentCount;
  const attendanceRate = students.length > 0 ? Math.round((presentCount/students.length)*100) : 0;

  const saveAttendance = async () => {
    if (!selectedSubject || students.length===0 || saving) return;
    setSaving(true);
    try {
      await facultyApi.markAttendance({
        subjectId: selectedSubject.subjectId,
        date:      todayISO(),
        students:  students.map(s => ({ studentId: s.id, status: s.present ? "PRESENT":"ABSENT" })),
      });
      setStudents(p => p.map(s => ({ ...s, alreadySaved:true })));
      showToast("success", "Attendance saved successfully!");
      // refresh today subjects
      if (facultyApi.getTodaySubjects) {
        const res = await facultyApi.getTodaySubjects();
        const list = Array.isArray(res?.data) ? res.data : [];
        setTodaySubjects(list);
      }
    } catch (err) {
      showToast("error", err?.response?.data?.message ?? "Failed to save attendance");
    } finally { setSaving(false); }
  };

  // ─── PDF: current attendance list ─────────────────────────────────────────
  const downloadMarkPDF = () => {
    generateAttendancePDF({
      title: `Attendance Sheet — ${selectedSubject?.subjectName}`,
      subtitle: `Date: ${fmtDate(todayISO())} | ${todayDayName()}`,
      columns: ["#","Roll No","Student Name","Enrollment No","Phone","Status"],
      rows: filteredStudents.map((s,i) => [
        i+1, s.rollNo??"-", s.name, s.enrollmentNumber??"-", s.phone??"-",
        s.present?"PRESENT":"ABSENT"
      ]),
      stats: { Total:students.length, Present:presentCount, Absent:absentCount, Rate:`${attendanceRate}%` },
      footer: `Subject: ${selectedSubject?.subjectName}`,
    });
  };

  // ─── HISTORY ──────────────────────────────────────────────────────────────
  const fetchHistory = useCallback(async () => {
    setHistLoading(true);
    try {
      let res;
      if (facultyApi.getAttendanceHistory) {
        res = await facultyApi.getAttendanceHistory({
          subjectId:   hSubject   || undefined,
          from:        hFrom      || undefined,
          to:          hTo        || undefined,
          status:      hStatus    || undefined,
          studentName: hStudent   || undefined,
          month:       hMonth     || undefined,
        });
      } else if (hSubject) {
        const r = await facultyApi.getAllAttendanceForSubject(hSubject);
        res = { data: { records: r?.data ?? [], totalRecords:0, present:0, absent:0, attendanceRate:0 }};
      } else { res = { data:{ records:[], totalRecords:0, present:0, absent:0, attendanceRate:0 }}; }

      const payload = res?.data ?? res;
      setHistRecs(Array.isArray(payload?.records) ? payload.records : []);
      setHistStats({
        totalRecords:   payload?.totalRecords   ?? 0,
        present:        payload?.present        ?? 0,
        absent:         payload?.absent         ?? 0,
        attendanceRate: payload?.attendanceRate ?? 0,
      });
    } catch (err) { console.error(err); showToast("error","Failed to load history"); }
    finally { setHistLoading(false); }
  }, [hSubject,hFrom,hTo,hStatus,hStudent,hMonth]);

  useEffect(() => { if (tab==="history") fetchHistory(); }, [tab,fetchHistory]);

  const filteredHist = useMemo(() => {
    const q = hSearch.toLowerCase();
    return q ? histRecs.filter(r =>
      r.studentName?.toLowerCase().includes(q) ||
      r.enrollmentNumber?.toLowerCase().includes(q) ||
      String(r.rollNo??"").includes(q)
    ) : histRecs;
  }, [histRecs, hSearch]);

  const downloadHistPDF = () => {
    const subName = allSubjects.find(s => String(s.subjectId)===String(hSubject))?.subjectName || "All Subjects";
    generateAttendancePDF({
      title: "Attendance History Report",
      subtitle: `Subject: ${subName} | Period: ${hMonth ? monthLabel(hMonth) : `${hFrom||"All"} – ${hTo||"All"}`} | Status: ${hStatus||"All"}`,
      columns: ["#","Roll No","Student Name","Enrollment No","Phone","Subject","Date","Status"],
      rows: filteredHist.map((r,i) => [
        i+1, r.rollNo??"-", r.studentName, r.enrollmentNumber??"-", r.phone??"-",
        r.subjectName??"-", fmtDate(r.attendanceDate), r.attendanceStatus
      ]),
      stats: {
        Total: histStats.totalRecords,
        Present: histStats.present,
        Absent: histStats.absent,
        Rate: `${histStats.attendanceRate}%`,
      },
      footer: `Filtered: ${filteredHist.length} records`,
    });
  };

  // ─── DAILY ────────────────────────────────────────────────────────────────
  const fetchDaily = useCallback(async () => {
    if (!dailySubject) return;
    setDailyLoading(true);
    setDailyData(null);
    try {
      let res;
      if (facultyApi.getDailySummary) {
        res = await facultyApi.getDailySummary(dailySubject, dailyDate);
      } else {
        res = await facultyApi.getAttendanceByDate(dailySubject, dailyDate);
      }
      setDailyData(res?.data ?? res);
    } catch (err) { console.error(err); showToast("error","Failed to load daily data"); }
    finally { setDailyLoading(false); }
  }, [dailySubject, dailyDate]);

  useEffect(() => { if (tab==="daily" && dailySubject) fetchDaily(); }, [tab, fetchDaily]);

  const downloadDailyPDF = () => {
    const students = dailyData?.students ?? [];
    generateAttendancePDF({
      title: `Daily Attendance — ${dailyData?.subjectName??""} — ${fmtDate(dailyDate)}`,
      subtitle: `Present: ${dailyData?.present} | Absent: ${dailyData?.absent} | Rate: ${dailyData?.rate}%`,
      columns: ["#","Roll No","Student Name","Enrollment No","Phone","Status"],
      rows: students.map((s,i) => [
        i+1, s.rollNo??"-", s.studentName??s.name, s.enrollmentNumber??"-", s.phone??"-",
        s.status??s.attendanceStatus??"-"
      ]),
      stats: { Total:dailyData?.total??students.length, Present:dailyData?.present??0, Absent:dailyData?.absent??0, Rate:`${dailyData?.rate??0}%` },
      footer: `Date: ${fmtDate(dailyDate)}`,
    });
  };

  // ─── LOW ATTENDANCE ───────────────────────────────────────────────────────
  const fetchLow = useCallback(async () => {
    setLowLoading(true);
    setLowData([]);
    try {
      let res;
      if (facultyApi.getLowAttendance) {
        res = await facultyApi.getLowAttendance(lowSubject||undefined, lowThreshold);
      } else { res = { data:{ students:[] } }; }
      const payload = res?.data ?? res;
      setLowData(Array.isArray(payload?.students) ? payload.students : []);
    } catch (err) { console.error(err); showToast("error","Failed to load low attendance"); }
    finally { setLowLoading(false); }
  }, [lowSubject, lowThreshold]);

  useEffect(() => { if (tab==="low") fetchLow(); }, [tab, fetchLow]);

  const filteredLow = useMemo(() => {
    const q = lowSearch.toLowerCase();
    return q ? lowData.filter(s =>
      s.studentName?.toLowerCase().includes(q) ||
      s.enrollmentNumber?.toLowerCase().includes(q) ||
      String(s.rollNo??"").includes(q)
    ) : lowData;
  }, [lowData, lowSearch]);

  const downloadLowPDF = () => {
    generateAttendancePDF({
      title: `Low Attendance Report (Below ${lowThreshold}%)`,
      subtitle: `Subject: ${allSubjects.find(s=>String(s.subjectId)===String(lowSubject))?.subjectName||"All Subjects"}`,
      columns: ["#","Roll No","Student Name","Enrollment No","Phone","Subject","Present","Absent","Total","Rate"],
      rows: filteredLow.map((s,i) => [
        i+1, s.rollNo??"-", s.studentName, s.enrollmentNumber??"-", s.phone??"-",
        s.subjectName??"-", s.present, s.absent, s.totalClasses, `${s.attendanceRate}%`
      ]),
      stats: { "Students Below Threshold": filteredLow.length, Threshold:`${lowThreshold}%` },
      footer: `Low Attendance Report`,
    });
  };

  // ─── MONTHLY MODAL ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!monthlyModal) return;
    (async () => {
      setMonthlyLoading(true);
      setMonthlyData(null);
      try {
        let res;
        if (facultyApi.getStudentMonthly) {
          res = await facultyApi.getStudentMonthly(
            monthlyModal.student.studentId ?? monthlyModal.student.id,
            monthlyModal.subjectId,
            monthlyMonth
          );
        } else { res = { data:{ dayWise:{}, present:0, absent:0, total:0, rate:0 }}; }
        setMonthlyData(res?.data ?? res);
      } catch (err) { console.error(err); }
      finally { setMonthlyLoading(false); }
    })();
  }, [monthlyModal, monthlyMonth]);

  const downloadMonthlyPDF = () => {
    if (!monthlyData) return;
    const dayWise = monthlyData.dayWise ?? {};
    generateAttendancePDF({
      title: `Monthly Attendance — ${monthlyData.studentName}`,
      subtitle: `${monthlyData.subjectName} | ${monthLabel(monthlyMonth)} | Roll: ${monthlyData.rollNo}`,
      columns: ["Date","Day","Status"],
      rows: Object.entries(dayWise).map(([date, status]) => [
        fmtDate(date),
        new Date(date+"T00:00:00").toLocaleDateString("en-IN",{weekday:"long"}),
        status,
      ]),
      stats: {
        Present: monthlyData.present,
        Absent:  monthlyData.absent,
        Total:   monthlyData.total,
        Rate:    `${monthlyData.rate}%`,
        Phone:   monthlyData.phone??"-",
      },
      footer: `Enrollment: ${monthlyData.enrollmentNumber??"-"}`,
    });
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {toast && <Toast {...toast} onDone={() => setToast(null)} />}

      {/* ── Monthly Modal ── */}
      {monthlyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMonthlyModal(null)} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col z-10">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <p className="font-black text-gray-900">Monthly Attendance</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {monthlyModal.student.studentName ?? monthlyModal.student.name} · Roll {monthlyModal.student.rollNo}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input type="month" value={monthlyMonth} onChange={e => setMonthlyMonth(e.target.value)}
                  className="rounded-xl border-2 border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 outline-none focus:border-indigo-300" />
                <button onClick={downloadMonthlyPDF}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-black hover:bg-gray-700">
                  <Download size={13}/> PDF
                </button>
                <button onClick={() => setMonthlyModal(null)}
                  className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                  <X size={14} className="text-gray-500" />
                </button>
              </div>
            </div>

            {/* Student info strip */}
            <div className="px-6 py-3 bg-indigo-50 border-b border-indigo-100 flex flex-wrap gap-4 text-xs font-semibold text-indigo-700">
              <span>Roll: <strong>{monthlyModal.student.rollNo}</strong></span>
              <span>Phone: <strong>{monthlyModal.student.phone??"-"}</strong></span>
              <span>Enrollment: <strong>{monthlyModal.student.enrollmentNumber??"-"}</strong></span>
              {monthlyData && (
                <>
                  <span className="text-emerald-700">Present: <strong>{monthlyData.present}</strong></span>
                  <span className="text-rose-600">Absent: <strong>{monthlyData.absent}</strong></span>
                  <span className="text-blue-700">Rate: <strong>{monthlyData.rate}%</strong></span>
                </>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {monthlyLoading ? (
                <div className="flex justify-center py-12"><Spinner /></div>
              ) : !monthlyData ? (
                <p className="text-center text-gray-400 py-12">No data</p>
              ) : (
                <>
                  {/* Calendar grid */}
                  <div className="grid grid-cols-7 gap-1 mb-4">
                    {["S","M","T","W","T","F","S"].map((d,i) => (
                      <div key={i} className="text-center text-[10px] font-black text-gray-400 py-1">{d}</div>
                    ))}
                  </div>
                  {(() => {
                    const [y, m] = monthlyMonth.split("-").map(Number);
                    const firstDay = new Date(y, m-1, 1).getDay();
                    const total   = daysInMonth(monthlyMonth);
                    const cells   = [];
                    for (let i=0; i<firstDay; i++) cells.push(<div key={`e${i}`}/>);
                    for (let d=1; d<=total; d++) {
                      const iso    = `${monthlyMonth}-${String(d).padStart(2,"0")}`;
                      const status = (monthlyData.dayWise??{})[iso];
                      cells.push(
                        <div key={d} className={`aspect-square rounded-xl flex flex-col items-center justify-center text-xs font-black transition-all
                          ${status==="PRESENT" ? "bg-emerald-500 text-white"
                          : status==="ABSENT"  ? "bg-rose-400 text-white"
                          :                     "bg-gray-100 text-gray-400"}`}>
                          {d}
                          {status && <span className="text-[7px] font-bold opacity-80 leading-none">{status[0]}</span>}
                        </div>
                      );
                    }
                    return <div className="grid grid-cols-7 gap-1">{cells}</div>;
                  })()}

                  {/* Legend */}
                  <div className="flex gap-4 mt-4 text-xs font-semibold">
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block"/> Present</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-rose-400 inline-block"/> Absent</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-gray-200 inline-block"/> No Class</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Fixed header ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200 shadow-sm transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Faculty Attendance</h1>
            <p className="text-xs text-gray-400 mt-0.5">
              {new Date().toLocaleDateString("en-IN",{weekday:"long",day:"2-digit",month:"long",year:"numeric"})}
              {" · "}{todayDayName()}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {tab==="mark" && selectedSubject && students.length>0 && (
              <>
                <span className="text-xs font-black text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1.5">{presentCount} P</span>
                <span className="text-xs font-black text-rose-500 bg-rose-50 border border-rose-200 rounded-full px-3 py-1.5">{absentCount} A</span>
                <span className="text-xs font-black text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-full px-3 py-1.5">{attendanceRate}%</span>
              </>
            )}
          </div>
        </div>
      </header>

      <div className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>

        {/* ── Banner ── */}
        {/* <div className="w-full px-6 sm:px-8 py-7 relative overflow-hidden"
          style={{ background:"linear-gradient(135deg,#0f172a 0%,#1e3a5f 55%,#1e40af 100%)" }}>
          <div className="absolute -top-12 -right-16 w-64 h-64 rounded-full bg-white/5 pointer-events-none"/>
          <div className="absolute -bottom-8 -left-8 w-48 h-48 rounded-full bg-white/5 pointer-events-none"/>
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">Attendance</h2>
              <p className="text-blue-300 text-sm mt-1.5">Academic Year 2024–25</p>
            </div>
            <div className="flex items-stretch gap-3 flex-wrap">
              {[
                { icon:<Users size={18}/>,      label:"Students",  value: tab==="mark"&&selectedSubject ? students.length : "—" },
                { icon:<TrendingUp size={18}/>,  label:"Rate",      value: tab==="mark"&&students.length ? `${attendanceRate}%` : "—" },
                { icon:<Calendar size={18}/>,    label:"Today",     value: todayDayName().slice(0,3) },
                { icon:<BookOpen size={18}/>,    label:"Subject",   value: selectedSubject?.subjectName?.slice(0,12)??"—" },
              ].map(s => (
                <div key={s.label} className="bg-white/10 border border-white/15 rounded-2xl px-3 py-3 flex items-center gap-2.5 min-w-[90px]">
                  <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0">{s.icon}</div>
                  <div>
                    <p className="text-[9px] font-bold text-blue-300 uppercase tracking-widest mb-0.5">{s.label}</p>
                    <p className="text-lg font-black text-white leading-none truncate max-w-[80px]">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {tab==="mark" && students.length>0 && (
            <div className="relative z-10 mt-5">
              <div className="flex justify-between mb-1.5">
                <span className="text-xs font-semibold text-blue-300">Progress</span>
                <span className="text-xs font-black text-white">{presentCount}/{students.length}</span>
              </div>
              <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                  style={{ width:`${attendanceRate}%` }}/>
              </div>
            </div>
          )}
        </div> */}

        {/* ── Body ── */}
        <div className="p-4 sm:p-6 flex flex-col gap-5">
          <TabBar active={tab} onChange={t => { setTab(t); if(t!=="mark"){setSelectedSubject(null);setStudents([]);} }} />

          {/* ══════════════════════════════════════════
              TAB: MARK ATTENDANCE
          ══════════════════════════════════════════ */}
          {tab==="mark" && (
            <>
              {/* Subject cards */}
              <div className="bg-white rounded-3xl border border-gray-200 border-t-4 border-t-blue-600 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center">
                      <Filter size={15} className="text-blue-600"/>
                    </div>
                    <div>
                      <h3 className="font-black text-sm tracking-widest text-gray-700 uppercase">Select Subject</h3>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        <span className="text-emerald-600 font-bold">Green</span> = lecture today ·
                        Use <span className="font-bold text-amber-600">Override</span> for extra classes
                      </p>
                    </div>
                  </div>
                  {selectedSubject && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-50 text-blue-600 border border-blue-200 rounded-full px-3 py-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"/>
                      {selectedSubject.subjectName}
                    </span>
                  )}
                </div>
                <div className="p-6">
                  {subjectsLoading ? (
                    <div className="flex justify-center py-8"><Spinner /></div>
                  ) : todaySubjects.length===0 ? (
                    <p className="text-sm text-gray-400 text-center py-8">No subjects assigned.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {todaySubjects.map(sub => {
                        const canTake   = canTakeAttendance(sub);
                        const isSelected= selectedSubject?.subjectId===sub.subjectId;
                        const isOver    = overrides.has(sub.subjectId);
                        return (
                          <div key={sub.subjectId}
                            onClick={() => canTake && handleSubjectSelect(sub)}
                            className={`relative rounded-2xl border-2 p-5 transition-all duration-200
                              ${isSelected ? "border-blue-500 ring-2 ring-blue-100 shadow-md"
                              : canTake    ? "border-emerald-300 hover:border-emerald-400 hover:shadow-md cursor-pointer"
                              :             "border-gray-200"}`}>
                            {/* Badge */}
                            <div className="absolute top-3 right-3">
                              {sub.attendanceTakenToday
                                ? <span className="text-[9px] font-black bg-emerald-100 text-emerald-600 rounded-full px-2 py-0.5">✓ Done</span>
                                : canTake
                                  ? <span className="text-[9px] font-black bg-blue-100 text-blue-600 rounded-full px-2 py-0.5">Mark Now</span>
                                  : <span className="text-[9px] font-black bg-gray-100 text-gray-400 rounded-full px-2 py-0.5">No Lecture</span>
                              }
                            </div>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${canTake ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-400"}`}>
                              <BookOpen size={18}/>
                            </div>
                            <p className="font-extrabold text-sm text-gray-900 leading-snug pr-10">{sub.subjectName}</p>
                            <p className="text-[11px] text-gray-400 mt-1 font-medium">Sem {sub.semester}</p>
                            {sub.timeSlot && (
                              <p className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
                                <Clock size={10}/> {sub.timeSlot}
                                {sub.room && <span className="text-gray-400 font-normal"> · {sub.room}</span>}
                              </p>
                            )}
                            {!sub.hasLectureToday && (
                              <button onClick={e => { e.stopPropagation(); toggleOverride(sub.subjectId); }}
                                className={`mt-3 flex items-center gap-1.5 text-[10px] font-black px-2.5 py-1 rounded-lg transition-all
                                  ${isOver ? "bg-amber-100 text-amber-700 hover:bg-amber-200" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
                                {isOver ? <><Unlock size={10}/> Unlock</> : <><Lock size={10}/> Override</>}
                              </button>
                            )}
                            {isSelected && (
                              <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-200 rounded-full px-2.5 py-0.5">
                                <Check size={9} strokeWidth={3}/> Selected
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Student table */}
              <div className="bg-white rounded-3xl border border-gray-200 border-t-4 border-t-emerald-500 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"/>
                    <h3 className="font-black text-sm tracking-widest text-gray-700 uppercase">
                      Student List {selectedSubject && <span className="ml-1 text-xs font-bold text-gray-400 normal-case tracking-normal">— {selectedSubject.subjectName}</span>}
                    </h3>
                  </div>
                  {selectedSubject && students.length>0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                        <input value={markSearch} onChange={e => setMarkSearch(e.target.value)}
                          placeholder="Search…"
                          className="pl-8 pr-3 py-2 rounded-xl border-2 border-gray-200 text-xs font-medium text-gray-700 outline-none focus:border-blue-300 w-32 bg-gray-50"/>
                      </div>
                      <button onClick={() => markAll(true)} className="text-xs font-bold px-3 py-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100">All P</button>
                      <button onClick={() => markAll(false)} className="text-xs font-bold px-3 py-2 rounded-xl bg-rose-50 text-rose-500 border border-rose-200 hover:bg-rose-100">All A</button>
                      <button onClick={downloadMarkPDF} className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-gray-900 text-white hover:bg-gray-700">
                        <Download size={12}/> PDF
                      </button>
                    </div>
                  )}
                </div>

                {!selectedSubject ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center px-6">
                    <div className="w-20 h-20 rounded-3xl bg-blue-50 flex items-center justify-center mb-5 border border-blue-100">
                      <Layers size={32} className="text-blue-300"/>
                    </div>
                    <p className="font-black text-gray-700 text-lg mb-2">No Students Loaded</p>
                    <p className="text-gray-400 text-sm max-w-xs">Select a subject above. Green border = lecture scheduled today.</p>
                  </div>
                ) : studentsLoading ? (
                  <div className="flex justify-center py-20"><Spinner /></div>
                ) : students.length===0 ? (
                  <div className="flex justify-center items-center py-16"><p className="font-black text-gray-400">No students found.</p></div>
                ) : (
                  <>
                    {/* Header row */}
                    <div className="hidden md:grid px-6 py-3 mt-2 bg-gray-50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest"
                      style={{ gridTemplateColumns:"48px 48px 1fr 120px 130px 110px 180px" }}>
                      <div>#</div><div>Roll</div><div>Student</div><div>Enrollment</div><div>Phone</div><div className="text-center">Status</div><div className="text-right">Mark</div>
                    </div>

                    {filteredStudents.map((s, i) => {
                      const realIdx = students.indexOf(s);
                      return (
                        <div key={s.id}
                          className={`flex flex-col md:grid px-6 py-4 border-b border-gray-100 last:border-0 gap-3 items-center transition-colors
                            ${s.present ? "hover:bg-gray-50/60" : "bg-rose-50/20 hover:bg-rose-50/30"}`}
                          style={{ gridTemplateColumns:"48px 48px 1fr 120px 130px 110px 180px" }}>
                          {/* # */}
                          <span className="hidden md:flex text-xs font-black text-gray-300">{i+1}</span>
                          {/* Roll */}
                          <span className="hidden md:flex text-xs font-black text-gray-600 bg-gray-100 rounded-lg px-2 py-1 justify-center">{s.rollNo??"-"}</span>
                          {/* Name */}
                          <div className="flex items-center gap-3 w-full md:w-auto">
                            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-black shrink-0">
                              {s.name?.charAt(0)?.toUpperCase()||"?"}
                            </div>
                            <div>
                              <p className="font-bold text-sm text-gray-900">{s.name}</p>
                              <p className="text-xs text-gray-400 md:hidden">Roll: {s.rollNo??"-"} · {s.enrollmentNumber??"-"} · {s.phone??"-"}</p>
                            </div>
                          </div>
                          {/* Enrollment */}
                          <span className="hidden md:block text-xs text-gray-500 font-medium">{s.enrollmentNumber??"-"}</span>
                          {/* Phone */}
                          <span className="hidden md:block text-xs text-gray-500 font-medium">{s.phone??"-"}</span>
                          {/* Status */}
                          <div className="flex md:justify-center">
                            <span className={`px-3 py-1.5 rounded-full text-xs font-black ${s.present ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-rose-50 text-rose-500 border border-rose-200"}`}>
                              {s.present?"Present":"Absent"}
                            </span>
                          </div>
                          {/* Buttons */}
                          <div className="flex gap-2 md:justify-end w-full md:w-auto">
                            <button onClick={() => mark(realIdx, true)}
                              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold border-2 transition-all active:scale-95
                                ${s.present ? "bg-emerald-500 text-white border-emerald-500" : "bg-white text-gray-400 border-gray-200 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-300"}`}>
                              <Check size={14}/> P
                            </button>
                            <button onClick={() => mark(realIdx, false)}
                              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold border-2 transition-all active:scale-95
                                ${!s.present ? "bg-rose-500 text-white border-rose-500" : "bg-white text-gray-400 border-gray-200 hover:bg-rose-50 hover:text-rose-500 hover:border-rose-300"}`}>
                              <X size={14}/> A
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    <div className="px-6 py-5 border-t border-gray-100 bg-gray-50 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-gray-500 font-medium">
                          <span className="font-black text-emerald-600">{presentCount}</span> present ·{" "}
                          <span className="font-black text-rose-500">{absentCount}</span> absent ·{" "}
                          <span className="font-black text-blue-600">{attendanceRate}%</span>
                        </p>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          {selectedSubject?.attendanceTakenToday ? "✓ Already saved today — you can modify and re-save" : "Not yet saved for today"}
                        </p>
                      </div>
                      <button onClick={saveAttendance} disabled={students.length===0||saving}
                        className={`inline-flex items-center gap-2 px-7 py-3 rounded-xl font-black text-sm shadow-sm transition-all active:scale-95
                          ${saving ? "bg-indigo-400 text-white cursor-wait" : "bg-indigo-600 text-white hover:bg-indigo-700"}`}>
                        {saving ? <><Spinner size="sm"/> Saving…</> : <><Check size={15} strokeWidth={3}/> Save Attendance</>}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          {/* ══════════════════════════════════════════
              TAB: HISTORY
          ══════════════════════════════════════════ */}
          {tab==="history" && (
            <>
              {/* Filters */}
              <div className="bg-white rounded-3xl border border-gray-200 border-t-4 border-t-indigo-500 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center"><Filter size={15} className="text-indigo-500"/></div>
                    <h3 className="font-black text-sm tracking-widest text-gray-700 uppercase">Filters</h3>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={fetchHistory} disabled={histLoading}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-600 border border-indigo-200 hover:bg-indigo-100 disabled:opacity-50">
                      <RefreshCw size={13} className={histLoading?"animate-spin":""}/> Apply
                    </button>
                    <button onClick={downloadHistPDF}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gray-900 text-white hover:bg-gray-700">
                      <Download size={13}/> PDF
                    </button>
                  </div>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label>Subject</Label>
                    <SelectBox value={hSubject} onChange={setHSubject}>
                      <option value="">All Subjects</option>
                      {allSubjects.map(s => <option key={s.subjectId} value={s.subjectId}>{s.subjectName}</option>)}
                    </SelectBox>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>Month</Label>
                    <input type="month" value={hMonth} onChange={e => { setHMonth(e.target.value); if(e.target.value){ setHFrom(""); setHTo(""); }}}
                      className="rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 outline-none focus:border-indigo-300"/>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>From Date</Label>
                    <input type="date" value={hFrom} onChange={e => { setHFrom(e.target.value); setHMonth(""); }}
                      className="rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 outline-none focus:border-indigo-300"/>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>To Date</Label>
                    <input type="date" value={hTo} onChange={e => { setHTo(e.target.value); setHMonth(""); }}
                      className="rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 outline-none focus:border-indigo-300"/>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>Status</Label>
                    <SelectBox value={hStatus} onChange={setHStatus}>
                      <option value="">All</option>
                      <option value="PRESENT">Present</option>
                      <option value="ABSENT">Absent</option>
                    </SelectBox>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>Student Name</Label>
                    <input value={hStudent} onChange={e => setHStudent(e.target.value)}
                      placeholder="Search name…"
                      className="rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 outline-none focus:border-indigo-300"/>
                  </div>
                </div>
                {(hSubject||hFrom||hTo||hStatus||hMonth||hStudent) && (
                  <div className="px-6 pb-4">
                    <button onClick={() => { setHSubject(""); setHFrom(""); setHTo(""); setHStatus(""); setHMonth(""); setHStudent(""); }}
                      className="text-xs font-bold text-rose-500 hover:underline">Clear all filters</button>
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard label="Total" value={histStats.totalRecords} icon={<FileText size={18}/>} bg="bg-indigo-50" text="text-indigo-700" border="border-indigo-200"/>
                <StatCard label="Present" value={histStats.present} icon={<CheckCircle2 size={18}/>} bg="bg-emerald-50" text="text-emerald-700" border="border-emerald-200"/>
                <StatCard label="Absent" value={histStats.absent} icon={<XCircle size={18}/>} bg="bg-rose-50" text="text-rose-600" border="border-rose-200"/>
                <StatCard label="Rate" value={`${histStats.attendanceRate}%`} icon={<BarChart2 size={18}/>} bg="bg-blue-50" text="text-blue-700" border="border-blue-200"/>
              </div>

              {/* Table */}
              <div className="bg-white rounded-3xl border border-gray-200 border-t-4 border-t-gray-800 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-gray-800"/>
                    <h3 className="font-black text-sm tracking-widest text-gray-700 uppercase">
                      Records <span className="text-xs font-bold text-gray-400 normal-case tracking-normal">— {filteredHist.length} shown</span>
                    </h3>
                  </div>
                  <div className="relative">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                    <input value={hSearch} onChange={e => setHSearch(e.target.value)} placeholder="Search roll / name…"
                      className="pl-8 pr-3 py-2 rounded-xl border-2 border-gray-200 text-xs font-medium text-gray-700 outline-none focus:border-indigo-300 w-40 bg-gray-50"/>
                  </div>
                </div>

                {histLoading ? (
                  <div className="flex justify-center py-20"><Spinner /></div>
                ) : filteredHist.length===0 ? (
                  <div className="flex flex-col items-center py-20 text-center">
                    <Calendar size={36} className="text-gray-200 mb-3"/>
                    <p className="font-black text-gray-400">No records. Apply filters and click Apply.</p>
                  </div>
                ) : (
                  <>
                    <div className="hidden md:grid px-6 py-2.5 bg-gray-50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest"
                      style={{ gridTemplateColumns:"40px 50px 1fr 120px 110px 110px 110px 90px" }}>
                      <div>#</div><div>Roll</div><div>Student</div><div>Enrollment</div><div>Phone</div><div>Subject</div><div className="text-center">Date</div><div className="text-center">Status</div>
                    </div>
                    <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                      {filteredHist.map((r, i) => (
                        <div key={r.attendanceId??i}
                          className={`flex flex-col md:grid px-6 py-3.5 items-center gap-2 hover:bg-gray-50/60 transition-colors ${r.attendanceStatus==="ABSENT"?"bg-rose-50/15":""}`}
                          style={{ gridTemplateColumns:"40px 50px 1fr 120px 110px 110px 110px 90px" }}>
                          <span className="hidden md:block text-xs font-black text-gray-300">{i+1}</span>
                          <span className="hidden md:block text-xs font-black text-gray-600 bg-gray-100 rounded-lg px-2 py-1 text-center">{r.rollNo??"-"}</span>
                          <div className="flex items-center gap-2.5 w-full md:w-auto">
                            <div className="w-8 h-8 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-black shrink-0">
                              {r.studentName?.charAt(0)?.toUpperCase()||"?"}
                            </div>
                            <div>
                              <p className="font-bold text-sm text-gray-900">{r.studentName}</p>
                              <p className="text-[11px] text-gray-400 md:hidden">Roll: {r.rollNo??"-"} · {fmtDate(r.attendanceDate)}</p>
                            </div>
                          </div>
                          <span className="hidden md:block text-xs text-gray-500">{r.enrollmentNumber??"-"}</span>
                          <span className="hidden md:block text-xs text-gray-500">{r.phone??"-"}</span>
                          <span className="hidden md:block text-xs text-gray-600 truncate">{r.subjectName??"-"}</span>
                          <span className="hidden md:block text-xs text-gray-600 text-center">{fmtDate(r.attendanceDate)}</span>
                          <div className="flex md:justify-center">
                            <span className={`inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full
                              ${r.attendanceStatus==="PRESENT" ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-rose-50 text-rose-500 border border-rose-200"}`}>
                              {r.attendanceStatus==="PRESENT"?<CheckCircle2 size={10}/>:<XCircle size={10}/>}
                              {r.attendanceStatus}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm text-gray-500 font-medium">
                        Showing <strong className="text-gray-700">{filteredHist.length}</strong> of <strong className="text-gray-700">{histStats.totalRecords}</strong> records
                      </p>
                      <button onClick={downloadHistPDF}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-black hover:bg-gray-700 active:scale-95">
                        <Download size={14}/> Download PDF
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          {/* ══════════════════════════════════════════
              TAB: DAILY VIEW
          ══════════════════════════════════════════ */}
          {tab==="daily" && (
            <>
              <div className="bg-white rounded-3xl border border-gray-200 border-t-4 border-t-teal-500 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-teal-50 flex items-center justify-center"><Eye size={15} className="text-teal-600"/></div>
                    <h3 className="font-black text-sm tracking-widest text-gray-700 uppercase">Daily Attendance View</h3>
                  </div>
                  {dailyData && (
                    <button onClick={downloadDailyPDF}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gray-900 text-white hover:bg-gray-700">
                      <Download size={13}/> PDF
                    </button>
                  )}
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label>Subject</Label>
                    <SelectBox value={dailySubject} onChange={v => { setDailySubject(v); setDailyData(null); }}>
                      <option value="">Select Subject</option>
                      {allSubjects.map(s => <option key={s.subjectId} value={s.subjectId}>{s.subjectName}</option>)}
                    </SelectBox>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>Date</Label>
                    <input type="date" value={dailyDate} onChange={e => setDailyDate(e.target.value)}
                      className="rounded-xl border-2 border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 outline-none focus:border-teal-300"/>
                  </div>
                  <div className="flex flex-col gap-1.5 justify-end">
                    <label className="text-[10px] text-transparent select-none uppercase tracking-widest">x</label>
                    <button onClick={fetchDaily} disabled={!dailySubject||dailyLoading}
                      className={`h-[46px] px-6 rounded-xl font-black text-sm transition-all active:scale-95
                        ${dailySubject && !dailyLoading ? "bg-teal-600 text-white hover:bg-teal-700" : "bg-gray-100 text-gray-300 cursor-not-allowed"}`}>
                      {dailyLoading ? "Loading…" : "Load"}
                    </button>
                  </div>
                </div>
              </div>

              {dailyLoading && <div className="flex justify-center py-12"><Spinner /></div>}

              {dailyData && !dailyLoading && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <StatCard label="Total"   value={dailyData.total??0}    icon={<Users size={18}/>}       bg="bg-indigo-50" text="text-indigo-700" border="border-indigo-200"/>
                    <StatCard label="Present" value={dailyData.present??0}  icon={<CheckCircle2 size={18}/>} bg="bg-emerald-50" text="text-emerald-700" border="border-emerald-200"/>
                    <StatCard label="Absent"  value={dailyData.absent??0}   icon={<XCircle size={18}/>}      bg="bg-rose-50"    text="text-rose-600"    border="border-rose-200"/>
                    <StatCard label="Rate"    value={`${dailyData.rate??0}%`} icon={<BarChart2 size={18}/>} bg="bg-teal-50"    text="text-teal-700"    border="border-teal-200"/>
                  </div>

                  <div className="bg-white rounded-3xl border border-gray-200 border-t-4 border-t-teal-500 shadow-sm overflow-hidden">
                    <div className="px-6 py-3 bg-teal-50 border-b border-teal-100 flex items-center gap-3">
                      <span className="font-black text-sm text-teal-800">{dailyData.subjectName} — {fmtDate(dailyDate)}</span>
                    </div>
                    <div className="hidden md:grid px-6 py-2.5 bg-gray-50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest"
                      style={{ gridTemplateColumns:"40px 50px 1fr 130px 120px 100px" }}>
                      <div>#</div><div>Roll</div><div>Student</div><div>Enrollment</div><div>Phone</div><div className="text-center">Status</div>
                    </div>
                    {(dailyData.students??[]).map((s,i) => (
                      <div key={s.studentId??i}
                        className={`flex flex-col md:grid px-6 py-3.5 border-b border-gray-100 last:border-0 items-center gap-2 transition-colors hover:bg-gray-50/60
                          ${(s.status??s.attendanceStatus)==="ABSENT"?"bg-rose-50/20":""}`}
                        style={{ gridTemplateColumns:"40px 50px 1fr 130px 120px 100px" }}>
                        <span className="hidden md:block text-xs font-black text-gray-300">{i+1}</span>
                        <span className="hidden md:block text-xs font-black text-gray-600 bg-gray-100 rounded-lg px-2 py-1 text-center">{s.rollNo??"-"}</span>
                        <div className="flex items-center gap-2.5 w-full md:w-auto">
                          <div className="w-9 h-9 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center text-xs font-black shrink-0">
                            {(s.studentName??s.name)?.charAt(0)?.toUpperCase()||"?"}
                          </div>
                          <div>
                            <p className="font-bold text-sm text-gray-900">{s.studentName??s.name}</p>
                            <p className="text-[11px] text-gray-400 md:hidden">Roll: {s.rollNo??"-"} · {s.phone??"-"}</p>
                          </div>
                        </div>
                        <span className="hidden md:block text-xs text-gray-500">{s.enrollmentNumber??"-"}</span>
                        <span className="hidden md:block text-xs text-gray-500">{s.phone??"-"}</span>
                        <div className="flex md:justify-center">
                          {(() => {
                            const st = s.status??s.attendanceStatus??"NOT_MARKED";
                            return (
                              <span className={`text-[11px] font-black px-2.5 py-1 rounded-full
                                ${st==="PRESENT" ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                                : st==="ABSENT"  ? "bg-rose-50 text-rose-500 border border-rose-200"
                                :                  "bg-gray-100 text-gray-400 border border-gray-200"}`}>
                                {st}
                              </span>
                            );
                          })()}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          {/* ══════════════════════════════════════════
              TAB: LOW ATTENDANCE
          ══════════════════════════════════════════ */}
          {tab==="low" && (
            <>
              <div className="bg-white rounded-3xl border border-gray-200 border-t-4 border-t-amber-500 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center"><AlertTriangle size={15} className="text-amber-600"/></div>
                    <h3 className="font-black text-sm tracking-widest text-gray-700 uppercase">Low Attendance Students</h3>
                  </div>
                  <button onClick={downloadLowPDF}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gray-900 text-white hover:bg-gray-700">
                    <Download size={13}/> PDF
                  </button>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label>Subject</Label>
                    <SelectBox value={lowSubject} onChange={setLowSubject}>
                      <option value="">All Subjects</option>
                      {allSubjects.map(s => <option key={s.subjectId} value={s.subjectId}>{s.subjectName}</option>)}
                    </SelectBox>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>Threshold %</Label>
                    <div className="flex items-center gap-3">
                      <input type="range" min="30" max="95" step="5" value={lowThreshold}
                        onChange={e => setLowThreshold(Number(e.target.value))}
                        className="flex-1 accent-amber-500"/>
                      <span className="text-sm font-black text-amber-600 w-12 text-center">{lowThreshold}%</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 justify-end">
                    <label className="text-[10px] text-transparent select-none uppercase tracking-widest">x</label>
                    <button onClick={fetchLow} disabled={lowLoading}
                      className={`h-[46px] px-6 rounded-xl font-black text-sm transition-all active:scale-95
                        ${!lowLoading ? "bg-amber-500 text-white hover:bg-amber-600" : "bg-gray-100 text-gray-300 cursor-wait"}`}>
                      {lowLoading ? "Loading…" : "Find Students"}
                    </button>
                  </div>
                </div>
              </div>

              {lowData.length>0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-3.5 flex items-center gap-3">
                  <AlertTriangle size={16} className="text-amber-600 shrink-0"/>
                  <p className="text-sm font-bold text-amber-800">
                    <span className="font-black">{lowData.length}</span> student{lowData.length!==1?"s":""} below <strong>{lowThreshold}%</strong> attendance threshold
                  </p>
                </div>
              )}

              {lowLoading ? (
                <div className="flex justify-center py-12"><Spinner /></div>
              ) : (
                <div className="bg-white rounded-3xl border border-gray-200 border-t-4 border-t-amber-500 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-black text-sm tracking-widest text-gray-700 uppercase">
                      Students Below {lowThreshold}%
                      <span className="ml-2 text-xs font-bold text-gray-400 normal-case tracking-normal">— {filteredLow.length} found</span>
                    </h3>
                    <div className="relative">
                      <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                      <input value={lowSearch} onChange={e => setLowSearch(e.target.value)} placeholder="Search…"
                        className="pl-8 pr-3 py-2 rounded-xl border-2 border-gray-200 text-xs font-medium text-gray-700 outline-none focus:border-amber-300 w-36 bg-gray-50"/>
                    </div>
                  </div>

                  {filteredLow.length===0 ? (
                    <div className="flex flex-col items-center py-16 text-center">
                      <CheckCircle2 size={36} className="text-emerald-300 mb-3"/>
                      <p className="font-black text-gray-500">No students below {lowThreshold}%</p>
                      <p className="text-gray-400 text-sm mt-1">All students have satisfactory attendance.</p>
                    </div>
                  ) : (
                    <>
                      <div className="hidden md:grid px-6 py-2.5 bg-gray-50 border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest"
                        style={{ gridTemplateColumns:"40px 50px 1fr 120px 110px 100px 90px 90px 80px 90px" }}>
                        <div>#</div><div>Roll</div><div>Student</div><div>Enrollment</div><div>Phone</div><div>Subject</div>
                        <div className="text-center">Present</div><div className="text-center">Absent</div><div className="text-center">Total</div><div className="text-center">Rate</div>
                      </div>
                      <div className="divide-y divide-gray-100">
                        {filteredLow.map((s,i) => (
                          <div key={`${s.studentId}-${s.subjectId}`}
                            className="flex flex-col md:grid px-6 py-4 items-center gap-2 hover:bg-amber-50/30 transition-colors"
                            style={{ gridTemplateColumns:"40px 50px 1fr 120px 110px 100px 90px 90px 80px 90px" }}>
                            <span className="hidden md:block text-xs font-black text-gray-300">{i+1}</span>
                            <span className="hidden md:block text-xs font-black text-gray-600 bg-gray-100 rounded-lg px-2 py-1 text-center">{s.rollNo??"-"}</span>
                            <div className="flex items-center gap-2.5 w-full md:w-auto">
                              <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-black shrink-0">
                                {s.studentName?.charAt(0)?.toUpperCase()||"?"}
                              </div>
                              <div>
                                <p className="font-bold text-sm text-gray-900">{s.studentName}</p>
                                <p className="text-[11px] text-gray-400 md:hidden">
                                  Roll: {s.rollNo??"-"} · {s.phone??"-"} · {s.attendanceRate}%
                                </p>
                              </div>
                            </div>
                            <span className="hidden md:block text-xs text-gray-500">{s.enrollmentNumber??"-"}</span>
                            <span className="hidden md:block text-xs text-gray-500">{s.phone??"-"}</span>
                            <span className="hidden md:block text-xs text-gray-600 truncate">{s.subjectName??"-"}</span>
                            <span className="hidden md:block text-sm font-black text-emerald-600 text-center">{s.present}</span>
                            <span className="hidden md:block text-sm font-black text-rose-500 text-center">{s.absent}</span>
                            <span className="hidden md:block text-sm font-semibold text-gray-600 text-center">{s.totalClasses}</span>
                            <div className="hidden md:flex justify-center">
                              <span className={`text-sm font-black px-3 py-1 rounded-xl
                                ${s.attendanceRate<50 ? "bg-rose-100 text-rose-700"
                                : s.attendanceRate<65  ? "bg-orange-100 text-orange-700"
                                :                        "bg-amber-100 text-amber-700"}`}>
                                {s.attendanceRate}%
                              </span>
                            </div>

                            {/* Monthly view button */}
                            <div className="md:col-span-0 flex items-center gap-2 mt-1 md:mt-0 md:absolute md:right-6">
                              {/* inline for mobile */}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Monthly view buttons row */}
                      <div className="px-6 py-4 border-t border-gray-100 bg-amber-50/30">
                        <p className="text-xs text-amber-700 font-semibold mb-3">Click a student to view their monthly attendance calendar:</p>
                        <div className="flex flex-wrap gap-2">
                          {filteredLow.map(s => (
                            <button key={`${s.studentId}-${s.subjectId}`}
                              onClick={() => setMonthlyModal({ student: s, subjectId: s.subjectId })}
                              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-white border border-amber-200 text-amber-700 hover:bg-amber-50 transition-colors">
                              <Calendar size={11}/>
                              {s.studentName} ({s.attendanceRate}%)
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}