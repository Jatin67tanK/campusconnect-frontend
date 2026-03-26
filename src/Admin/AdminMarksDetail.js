import { useState, useMemo, useEffect } from "react";
import {
  ArrowLeft, CheckCircle2, RotateCcw, AlertTriangle,
  Users, TrendingUp, Award, Download, MessageSquare, X, Send
} from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import axios from "../api/axiosConfig";
import { STATUS_META } from "./marksData";

function StatusChip({ status }) {
  const m = STATUS_META[status] || STATUS_META.NOT_STARTED;
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-full border ${m.bg} ${m.text} ${m.border}`}>
      <span className={`w-2 h-2 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

function ReturnModal({ onClose, onSubmit }) {
  const [note, setNote] = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-7">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h3 className="font-black text-gray-900 text-lg">Return for Correction</h3>
            <p className="text-xs text-gray-400 mt-1">Provide a note explaining what needs to be corrected.</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-400">
            <X size={16} />
          </button>
        </div>
        <div className="mb-5">
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
            Correction Note <span className="text-rose-400">*</span>
          </label>
          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={4}
            placeholder="e.g. Please re-check marks for student ID 101 — the mid-term score seems incorrect."
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm resize-none focus:outline-none focus:border-rose-400 transition-colors"
          />
        </div>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 h-11 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={() => note.trim() && onSubmit(note)} disabled={!note.trim()}
            className="flex-1 h-11 rounded-xl bg-rose-500 text-white text-sm font-black hover:bg-rose-600 active:scale-95 transition-all disabled:opacity-40 flex items-center justify-center gap-2">
            <Send size={14} /> Return to Faculty
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── PDF Export ───────────────────────────────────────────────────────────────
function exportToPDF(data, studentRows, avgPct) {
  const win = window.open("", "_blank");
  if (!win) { alert("Please allow popups to export PDF"); return; }

  const components = data.components || [];

  // Column headers
  const compHeaders = components
    .map(c => `<th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px;white-space:nowrap">${c.name}<br><span style="font-weight:normal;font-size:10px">/ ${c.maxMarks}</span></th>`)
    .join("");

  // Student rows
  const studentRowsHtml = studentRows.map((s, i) => {
    const compCells = components.map((c, ci) => {
      const val = s.marks[ci] ?? 0;
      const max = c.maxMarks || 1;
      const pct = val / max;
      const color = pct < 0.5 ? "#dc2626" : pct >= 0.8 ? "#16a34a" : "#000";
      return `<td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px;color:${color};font-weight:bold">${val}</td>`;
    }).join("");

    const rowBg = i % 2 === 0 ? "#fff" : "#f9f9f9";
    const pctColor = s.pct >= 75 ? "#16a34a" : s.pct >= 50 ? "#d97706" : "#dc2626";

    return `
      <tr style="background:${rowBg}">
        <td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px">${s.rollNo || i+1}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px;font-weight:bold">${s.name}</td>
        ${compCells}
        <td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px;font-weight:bold">${s.total}</td>
        <td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px;color:${pctColor};font-weight:bold">${s.pct}%</td>
      </tr>`;
  }).join("");

  // Class average row
  const avgCompCells = components.map((c, ci) => {
    const avg = studentRows.length
      ? (studentRows.reduce((a, s) => a + (s.marks[ci] ?? 0), 0) / studentRows.length).toFixed(1)
      : 0;
    return `<td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px;font-weight:bold;background:#f0f0f0">${avg}</td>`;
  }).join("");
  const avgTotal = studentRows.length
    ? Math.round(studentRows.reduce((a, s) => a + s.total, 0) / studentRows.length)
    : 0;

  // Component breakdown section
  const compBreakdown = components.map((c, ci) => {
    const marks = studentRows.map(s => s.marks[ci] ?? 0);
    const avg     = marks.length ? (marks.reduce((a, b) => a + b, 0) / marks.length).toFixed(1) : 0;
    const highest = marks.length ? Math.max(...marks) : 0;
    const lowest  = marks.length ? Math.min(...marks) : 0;
    const pct     = c.maxMarks ? Math.round((avg / c.maxMarks) * 100) : 0;
    return `
      <tr style="background:${ci%2===0?"#fff":"#f9f9f9"}">
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px;font-weight:bold">${c.name}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px;text-align:center">${c.type}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px;text-align:center">${c.maxMarks}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px;text-align:center;font-weight:bold">${avg}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px;text-align:center;color:#16a34a;font-weight:bold">${highest}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px;text-align:center;color:#dc2626;font-weight:bold">${lowest}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px;text-align:center;font-weight:bold">${pct}%</td>
      </tr>`;
  }).join("");

  const below50  = studentRows.filter(s => s.pct < 50).length;
  const above75  = studentRows.filter(s => s.pct >= 75).length;
  const genDate  = new Date().toLocaleString("en-IN");
  const subName  = data.subject?.name ?? data.subjectName ?? "—";
  const facName  = data.faculty?.name ?? data.facultyName ?? "—";
  const facDept  = data.faculty?.dept ?? data.department ?? "—";
  const division = data.division ?? "—";
  const year     = data.year     ?? data.academicYear ?? "—";
  const semester = data.semester ?? "—";
  const submittedAt = data.submittedAt ?? "—";
  const statusLabel = data.status ?? "—";

  win.document.write(`<!DOCTYPE html>
<html><head>
<meta charset="UTF-8">
<title>Internal Marks — ${subName}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; color: #000; padding: 24px; font-size: 12px; }
  h1 { font-size: 18px; font-weight: 900; text-align: center; margin-bottom: 4px; }
  h2 { font-size: 13px; font-weight: 700; margin: 20px 0 8px; border-bottom: 2px solid #000; padding-bottom: 4px; }
  .subtitle { text-align: center; font-size: 11px; color: #444; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; margin-bottom: 16px; font-size: 11px; }
  .info-grid span { color: #555; }
  .info-grid strong { color: #000; }
  .stats-row { display: flex; gap: 24px; margin-bottom: 16px; font-size: 11px; }
  .stat { background: #f5f5f5; border: 1px solid #000; border-radius: 6px; padding: 8px 14px; }
  .stat .val { font-size: 20px; font-weight: 900; line-height: 1; }
  .stat .lbl { font-size: 9px; text-transform: uppercase; letter-spacing: 0.05em; color: #555; margin-top: 2px; }
  .footer { margin-top: 24px; font-size: 10px; color: #777; text-align: right; }
  @media print {
    .no-print { display: none; }
    body { padding: 16px; }
  }
</style>
</head><body>

<h1>Internal Marks Report</h1>
<div class="subtitle">Academic Year ${year} | Generated: ${genDate}</div>

<h2>Submission Details</h2>
<div class="info-grid">
  <div><span>Subject: </span><strong>${subName}</strong></div>
  <div><span>Faculty: </span><strong>${facName}</strong></div>
  <div><span>Department: </span><strong>${facDept}</strong></div>
  <div><span>Division: </span><strong>Div ${division}</strong></div>
  <div><span>Semester: </span><strong>Sem ${semester}</strong></div>
  <div><span>Status: </span><strong>${statusLabel}</strong></div>
  <div><span>Submitted At: </span><strong>${submittedAt}</strong></div>
  <div><span>Total Students: </span><strong>${studentRows.length}</strong></div>
</div>

<div class="stats-row">
  <div class="stat"><div class="val">${studentRows.length}</div><div class="lbl">Students</div></div>
  <div class="stat"><div class="val">${avgPct}%</div><div class="lbl">Class Avg</div></div>
  <div class="stat"><div class="val">${above75}</div><div class="lbl">Above 75%</div></div>
  <div class="stat"><div class="val" style="color:#dc2626">${below50}</div><div class="lbl">Below 50%</div></div>
</div>

<h2>Student Marks</h2>
<table>
  <thead>
    <tr>
      <th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px">Roll No</th>
      <th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px;text-align:left">Student Name</th>
      ${compHeaders}
      <th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px">Total</th>
      <th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px">%</th>
    </tr>
  </thead>
  <tbody>
    ${studentRowsHtml}
    <tr style="background:#f0f0f0">
      <td style="border:1px solid #000;padding:6px 10px;font-size:11px;font-weight:bold;text-align:center">—</td>
      <td style="border:1px solid #000;padding:6px 10px;font-size:11px;font-weight:bold">Class Average</td>
      ${avgCompCells}
      <td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px;font-weight:bold">${avgTotal}</td>
      <td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px;font-weight:bold">${avgPct}%</td>
    </tr>
  </tbody>
</table>

<h2>Component-wise Breakdown</h2>
<table>
  <thead>
    <tr>
      <th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px;text-align:left">Component</th>
      <th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px">Type</th>
      <th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px">Max Marks</th>
      <th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px">Avg</th>
      <th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px">Highest</th>
      <th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px">Lowest</th>
      <th style="border:1px solid #000;padding:7px 10px;background:#000;color:#fff;font-size:11px">Avg %</th>
    </tr>
  </thead>
  <tbody>${compBreakdown}</tbody>
</table>

${data.returnNote ? `
<h2>Return Note</h2>
<div style="border:1px solid #000;padding:10px 14px;font-size:11px;background:#fff8f8;border-radius:4px">
  ${data.returnNote}
</div>` : ""}

<div class="footer">
  ${subName} · Div ${division} · ${year} · Total ${studentRows.length} students · Generated ${genDate}
</div>

<script>window.onload = () => window.print();</script>
</body></html>`);

  win.document.close();
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AdminMarksDetail({ submission, onNavigate }) {
  const { open } = useSidebar();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState(submission?.status || "SUBMITTED");
  const [returnModal, setReturn] = useState(false);
  const [approved, setApproved] = useState(false);
  const [searchSt, setSearchSt] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (submission?.id) fetchMarksDetail(submission.id);
  }, [submission]);

  const fetchMarksDetail = async (id) => {
    try {
      setLoading(true);
      setError(null);
      const { data: res } = await axios.get(`/api/admin/internal-marks/submissions/${id}`);
      setData(res);
      setStatus(res.status);
    } catch (err) {
      console.error("Error fetching marks detail:", err);
      setError("Failed to load submission details.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await axios.put(`/api/admin/internal-marks/submissions/${data.id}/approve`);
      setStatus("APPROVED");
      setApproved(true);
      setData(prev => ({ ...prev, status: "APPROVED" }));
      setTimeout(() => setApproved(false), 3000);
    } catch (err) {
      console.error("Error approving:", err);
      alert("Failed to approve submission.");
    }
  };

  const handleReturn = async (note) => {
    try {
      await axios.put(`/api/admin/internal-marks/submissions/${data.id}/return`, { returnNote: note });
      setStatus("RETURNED");
      setData(prev => ({ ...prev, status: "RETURNED", returnNote: note }));
      setReturn(false);
    } catch (err) {
      console.error("Error returning:", err);
      alert("Failed to return submission.");
    }
  };

  const studentRows = useMemo(() => {
    if (!data?.students || !data?.components) return [];
    const q = searchSt.toLowerCase();
    return data.students
      .filter(s => !q || s.name?.toLowerCase().includes(q) || s.rollNo?.toLowerCase().includes(q))
      .map(s => {
        const marks = data.components.map(c => {
          const val = s.marks?.[c.id];
          return val !== undefined ? Number(val) : 0;
        });
        const total  = marks.reduce((a, b) => a + b, 0);
        const maxTot = data.components.reduce((a, c) => a + c.maxMarks, 0);
        const pct    = maxTot ? Math.round((total / maxTot) * 100) : 0;
        return { ...s, marks, total, maxTotal: maxTot, pct };
      });
  }, [data, searchSt]);

  const avgPct    = studentRows.length ? Math.round(studentRows.reduce((a, s) => a + s.pct, 0) / studentRows.length) : 0;
  const topscorer = [...studentRows].sort((a, b) => b.total - a.total)[0];
  const below50   = studentRows.filter(s => s.pct < 50).length;
  const canAct    = status === "SUBMITTED";

  if (loading) return (
    <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-gray-400 text-sm font-medium">Loading marks detail…</p>
      </div>
    </div>
  );

  if (error || !data) return (
    <div className="min-h-screen bg-[#F4F6FB] flex flex-col items-center justify-center gap-3">
      <p className="text-rose-500 font-bold">{error || "No data found"}</p>
      <button onClick={() => onNavigate?.("overview")}
        className="px-4 py-2 bg-gray-700 text-white rounded-xl text-sm font-semibold">
        ← Back to Overview
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {/* Header */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200 shadow-sm z-30 transition-all duration-300 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => onNavigate?.("overview")}
              className="w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-500 shrink-0">
              <ArrowLeft size={16} />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-gray-900 truncate">{data.subject?.name ?? data.subjectName}</h1>
              <p className="text-xs text-gray-400 mt-0.5">
                Div {data.division} · {data.year ?? data.academicYear} · Sem {data.semester}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <StatusChip status={status} />
            {canAct && (
              <>
                <button onClick={() => setReturn(true)}
                  className="h-9 px-4 rounded-xl border border-rose-200 text-rose-500 text-sm font-bold hover:bg-rose-50 flex items-center gap-2 transition-colors">
                  <RotateCcw size={14} /> Return
                </button>
                <button onClick={handleApprove}
                  className="h-9 px-4 rounded-xl bg-emerald-600 text-white text-sm font-black hover:bg-emerald-700 active:scale-95 transition-all flex items-center gap-2">
                  <CheckCircle2 size={14} /> Approve
                </button>
              </>
            )}
            {/* ── Export PDF Button ── */}
            <button
              onClick={() => exportToPDF(data, studentRows, avgPct)}
              disabled={studentRows.length === 0}
              className="h-9 px-4 rounded-xl bg-gray-900 text-white text-sm font-bold hover:bg-gray-700 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
              <Download size={14} /> Export PDF
            </button>
          </div>
        </div>
      </header>

      <div className={`pt-16 transition-all duration-300 `}>

        {/* Hero banner */}
        <div className="w-full px-8 py-7 relative overflow-hidden"
          style={{ background: "linear-gradient(135deg,#0f766e 0%,#0d9488 50%,#0891b2 100%)" }}>
          <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/5 pointer-events-none" />

          {approved && (
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-white text-emerald-700 rounded-2xl px-4 py-3 shadow-lg border border-emerald-100 text-sm font-bold z-10">
              <CheckCircle2 size={16} className="text-emerald-500" /> Marks Approved Successfully!
            </div>
          )}

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div>
              <h2 className="text-3xl font-black text-white tracking-tight">{data.subject?.name ?? data.subjectName}</h2>
              <p className="text-teal-200 text-sm mt-1">
                Submitted by <strong className="text-white">{data.faculty?.name ?? data.facultyName}</strong>
                {(data.faculty?.dept ?? data.department) && ` · ${data.faculty?.dept ?? data.department}`}
              </p>
              {data.submittedAt && <p className="text-teal-300 text-xs mt-1">Submitted on {data.submittedAt}</p>}
            </div>
            <div className="flex flex-wrap gap-3">
              {[
                { icon: <Users size={18}/>,         label: "Students",   value: studentRows.length },
                { icon: <TrendingUp size={18}/>,    label: "Avg Score",  value: `${avgPct}%` },
                { icon: <Award size={18}/>,         label: "Top Scorer", value: topscorer?.name?.split(" ")[0] || "—" },
                { icon: <AlertTriangle size={18}/>, label: "Below 50%",  value: below50 },
              ].map(s => (
                <div key={s.label} className="bg-white/10 border border-white/15 rounded-2xl px-4 py-3 flex items-center gap-3 min-w-[130px]">
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center text-white shrink-0">{s.icon}</div>
                  <div>
                    <p className="text-[10px] font-bold text-teal-200 uppercase tracking-widest">{s.label}</p>
                    <p className="text-2xl font-black text-white leading-none">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-5">
            <div className="flex justify-between mb-1.5">
              <span className="text-xs font-semibold text-teal-200">Class Average</span>
              <span className="text-xs font-black text-white">{avgPct}%</span>
            </div>
            <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full transition-all duration-700" style={{ width: `${avgPct}%` }} />
            </div>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-5">

          {/* Return note banner */}
          {status === "RETURNED" && data.returnNote && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl px-5 py-4 flex items-start gap-3">
              <MessageSquare size={18} className="text-rose-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-black text-rose-700">Return Note</p>
                <p className="text-sm text-rose-600 mt-1">{data.returnNote}</p>
              </div>
            </div>
          )}

          {/* Marks table */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
                <h3 className="font-black text-sm text-gray-700 uppercase tracking-widest">
                  Student Marks — Div {data.division}
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <input value={searchSt} onChange={e => setSearchSt(e.target.value)}
                    placeholder="Search student…"
                    className="h-9 pl-9 pr-4 rounded-xl border border-gray-200 text-sm w-48 focus:outline-none focus:border-teal-400" />
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                  </svg>
                </div>
                {/* Inline export button in table header too */}
                <button
                  onClick={() => exportToPDF(data, studentRows, avgPct)}
                  disabled={studentRows.length === 0}
                  className="h-9 px-3 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 flex items-center gap-1.5 disabled:opacity-40">
                  <Download size={13} /> PDF
                </button>
              </div>
            </div>

            {/* Column headers */}
            <div className="grid px-6 py-3 bg-gray-50 border-b border-gray-100 text-[11px] font-black text-gray-400 uppercase tracking-widest"
              style={{ gridTemplateColumns: `60px 1fr ${data.components.map(() => "90px").join(" ")} 90px 90px 80px` }}>
              <div>Roll</div>
              <div>Student Name</div>
              {data.components.map(c => (
                <div key={c.id} className="text-center">
                  {c.name}<br />
                  <span className="text-gray-300 normal-case font-medium">/{c.maxMarks}</span>
                </div>
              ))}
              <div className="text-center">Total</div>
              <div className="text-center">Max</div>
              <div className="text-center">%</div>
            </div>

            {studentRows.length === 0 ? (
              <div className="py-16 text-center text-gray-400 font-medium">No student marks found.</div>
            ) : (
              studentRows.map(s => (
                <div key={s.id}
                  className={`grid px-6 py-4 items-center border-b border-gray-100 last:border-0 transition-colors
                    ${s.pct < 50 ? "bg-rose-50/20 hover:bg-rose-50/30" : "hover:bg-gray-50/60"}`}
                  style={{ gridTemplateColumns: `60px 1fr ${data.components.map(() => "90px").join(" ")} 90px 90px 80px` }}>

                  <div>
                    <span className="inline-flex w-10 h-10 rounded-xl bg-gray-100 items-center justify-center text-xs font-black text-gray-600">
                      {s.rollNo?.split("-")[1] || s.rollNo}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${s.avatarBg || "bg-indigo-100 text-indigo-600"}`}>
                      {s.initials}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900">{s.name}</p>
                      <p className="text-xs text-gray-400">{s.rollNo}</p>
                    </div>
                  </div>

                  {s.marks.map((m, ci) => {
                    const max = data.components[ci]?.maxMarks || 0;
                    const pct = max ? m / max : 0;
                    return (
                      <div key={ci} className="text-center">
                        <span className={`text-sm font-black ${pct < 0.5 ? "text-rose-600" : pct >= 0.8 ? "text-emerald-600" : "text-gray-800"}`}>
                          {m}
                        </span>
                      </div>
                    );
                  })}

                  <div className="text-center"><span className="text-sm font-black text-gray-800">{s.total}</span></div>
                  <div className="text-center"><span className="text-xs text-gray-400 font-medium">{s.maxTotal}</span></div>
                  <div className="text-center">
                    <span className={`text-sm font-black px-2 py-1 rounded-lg
                      ${s.pct >= 75 ? "text-emerald-700 bg-emerald-50" : s.pct >= 50 ? "text-amber-700 bg-amber-50" : "text-rose-700 bg-rose-50"}`}>
                      {s.pct}%
                    </span>
                  </div>
                </div>
              ))
            )}

            {/* Class average footer */}
            {studentRows.length > 0 && (
              <div className="grid px-6 py-4 bg-gray-50 border-t border-gray-200 text-xs font-black text-gray-500 uppercase tracking-widest"
                style={{ gridTemplateColumns: `60px 1fr ${data.components.map(() => "90px").join(" ")} 90px 90px 80px` }}>
                <div />
                <div>Class Average</div>
                {data.components.map((c, ci) => {
                  const avg = studentRows.length
                    ? Math.round((studentRows.reduce((a, s) => a + s.marks[ci], 0) / studentRows.length) * 10) / 10
                    : 0;
                  return <div key={ci} className="text-center text-indigo-600">{avg}</div>;
                })}
                <div className="text-center text-indigo-600">
                  {studentRows.length ? Math.round(studentRows.reduce((a, s) => a + s.total, 0) / studentRows.length) : 0}
                </div>
                <div />
                <div className="text-center text-indigo-600">{avgPct}%</div>
              </div>
            )}
          </div>

          {/* Component breakdown cards */}
          {data.components.length > 0 && (
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 px-1">
                Mark Components Breakdown
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {data.components.map((c, ci) => {
                  const marks   = studentRows.map(s => s.marks[ci]);
                  const avg     = marks.length ? Math.round(marks.reduce((a, b) => a + b, 0) / marks.length) : 0;
                  const highest = marks.length ? Math.max(...marks) : 0;
                  const lowest  = marks.length ? Math.min(...marks) : 0;
                  const pct     = c.maxMarks ? Math.round((avg / c.maxMarks) * 100) : 0;
                  const typeColors = {
                    Exam:       "bg-indigo-100 text-indigo-700",
                    Assignment: "bg-emerald-100 text-emerald-700",
                    Quiz:       "bg-amber-100 text-amber-700",
                    Practical:  "bg-purple-100 text-purple-700",
                  };
                  return (
                    <div key={c.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black ${typeColors[c.type] || "bg-gray-100 text-gray-700"}`}>
                          {c.type?.[0]}
                        </span>
                        <span className="text-xs font-bold text-gray-400">/{c.maxMarks}</span>
                      </div>
                      <p className="font-black text-gray-900 text-sm">{c.name}</p>
                      <p className="text-xs text-gray-400 mb-3">{c.type}</p>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3">
                        <div className="h-full bg-indigo-400 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="grid grid-cols-3 text-center">
                        <div><p className="text-xs text-gray-400">Avg</p>   <p className="font-black text-sm text-gray-800">{avg}</p></div>
                        <div><p className="text-xs text-gray-400">High</p>  <p className="font-black text-sm text-emerald-600">{highest}</p></div>
                        <div><p className="text-xs text-gray-400">Low</p>   <p className="font-black text-sm text-rose-500">{lowest}</p></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      </div>

      {returnModal && <ReturnModal onClose={() => setReturn(false)} onSubmit={handleReturn} />}
    </div>
  );
}