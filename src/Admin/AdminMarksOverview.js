import { useState, useMemo, useEffect } from "react";
import {
  Search, CheckCircle2, Clock, FileText, RotateCcw,
  BookOpen, ChevronDown, Eye, Download, BarChart2
} from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import axios from "../api/axiosConfig";
import { STATUS_META } from "./marksData";

function StatusChip({ status }) {
  const m = STATUS_META[status] || STATUS_META.NOT_STARTED;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${m.bg} ${m.text} ${m.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <div className="relative">
      <select value={value} onChange={e => onChange(e.target.value)}
        className="appearance-none h-10 pl-3 pr-8 rounded-xl border border-gray-200 text-sm bg-white text-gray-700 font-medium focus:outline-none focus:border-blue-400 cursor-pointer">
        <option value="">{label}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
    </div>
  );
}

// ─── PDF Export for Overview ──────────────────────────────────────────────────
function exportOverviewPDF(rows, counts, filterLabel) {
  const win = window.open("", "_blank");
  if (!win) { alert("Please allow popups to export PDF"); return; }

  const genDate = new Date().toLocaleString("en-IN");

  const tableRows = rows.map((r, i) => {
    const statusMeta = STATUS_META[r.status] || STATUS_META.NOT_STARTED;
    const rowBg      = i % 2 === 0 ? "#fff" : "#f9f9f9";
    const statusColor =
      r.status === "APPROVED"    ? "#16a34a" :
      r.status === "SUBMITTED"   ? "#2563eb" :
      r.status === "RETURNED"    ? "#dc2626" :
      r.status === "DRAFT"       ? "#d97706" : "#6b7280";

    return `
      <tr style="background:${rowBg}">
        <td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px">${i + 1}</td>
        <td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px;font-weight:bold">${r.subjectId ?? "—"}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px;font-weight:bold">${r.subject?.name ?? r.subjectName ?? "—"}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px">${r.faculty?.name ?? r.facultyName ?? "—"}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px">${r.faculty?.dept ?? r.department ?? "—"}</td>
        <td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px">Div ${r.division ?? "—"}</td>
        <td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px">Sem ${r.semester ?? "—"}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:11px">${r.course?.name ?? "—"}</td>
        <td style="border:1px solid #000;padding:6px 10px;text-align:center;font-size:11px;font-weight:bold;color:${statusColor}">${statusMeta.label}</td>
        <td style="border:1px solid #000;padding:6px 10px;font-size:10px;color:#555">${r.submittedAt ?? "—"}</td>
      </tr>`;
  }).join("");

  win.document.write(`<!DOCTYPE html>
<html><head>
<meta charset="UTF-8">
<title>Internal Marks — Overview Report</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body  { font-family: Arial, sans-serif; color: #000; padding: 24px; font-size: 12px; }
  h1    { font-size: 18px; font-weight: 900; text-align: center; margin-bottom: 4px; }
  h2    { font-size: 13px; font-weight: 700; margin: 20px 0 8px; border-bottom: 2px solid #000; padding-bottom: 4px; }
  .sub  { text-align: center; font-size: 11px; color: #444; margin-bottom: 18px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 11px; }
  th    { border: 1px solid #000; padding: 7px 10px; background: #000; color: #fff; font-size: 11px; white-space: nowrap; }
  .stats{ display: flex; gap: 20px; flex-wrap: wrap; margin-bottom: 18px; }
  .stat { border: 2px solid #000; border-radius: 6px; padding: 8px 16px; min-width: 100px; }
  .stat .val { font-size: 22px; font-weight: 900; line-height: 1; }
  .stat .lbl { font-size: 9px; text-transform: uppercase; letter-spacing: 0.06em; color: #555; margin-top: 3px; }
  .footer { margin-top: 24px; font-size: 10px; color: #777; text-align: right; }
  @media print { body { padding: 14px; } }
</style>
</head><body>

<h1>Internal Marks Overview Report</h1>
<div class="sub">Academic Year 2024–25 &nbsp;|&nbsp; ${filterLabel} &nbsp;|&nbsp; Generated: ${genDate}</div>

<h2>Summary</h2>
<div class="stats">
  <div class="stat"><div class="val">${counts.total}</div><div class="lbl">Total Subjects</div></div>
  <div class="stat"><div class="val" style="color:#16a34a">${counts.approved}</div><div class="lbl">Approved</div></div>
  <div class="stat"><div class="val" style="color:#2563eb">${counts.submitted}</div><div class="lbl">Pending Review</div></div>
  <div class="stat"><div class="val" style="color:#d97706">${counts.draft}</div><div class="lbl">Draft</div></div>
  <div class="stat"><div class="val" style="color:#dc2626">${counts.returned}</div><div class="lbl">Returned</div></div>
  <div class="stat"><div class="val" style="color:#6b7280">${counts.notStarted}</div><div class="lbl">Not Started</div></div>
  <div class="stat"><div class="val">${counts.total ? Math.round((counts.approved / counts.total) * 100) : 0}%</div><div class="lbl">Completion</div></div>
</div>

<h2>Submissions (${rows.length} records)</h2>
<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Sub ID</th>
      <th style="text-align:left">Subject Name</th>
      <th style="text-align:left">Faculty</th>
      <th style="text-align:left">Department</th>
      <th>Division</th>
      <th>Semester</th>
      <th style="text-align:left">Course</th>
      <th>Status</th>
      <th style="text-align:left">Submitted At</th>
    </tr>
  </thead>
  <tbody>${tableRows}</tbody>
</table>

<div class="footer">
  Total ${rows.length} submissions shown &nbsp;|&nbsp; Generated ${genDate}
</div>

<script>window.onload = () => window.print();</script>
</body></html>`);

  win.document.close();
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AdminMarksOverview({ onNavigate }) {
  const { open } = useSidebar();
  const [rows,           setRows]           = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState(null);
  const [search,         setSearch]         = useState("");
  const [filterStatus,   setFilterStatus]   = useState("");
  const [filterCourse,   setFilterCourse]   = useState("");
  const [filterSemester, setFilterSemester] = useState("");

  useEffect(() => { fetchSubmissions(); }, []);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axios.get("/api/admin/internal-marks/submissions");
      setRows(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching submissions:", err);
      setError("Failed to load submissions. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return rows.filter(r => {
      const matchSearch   = !q
        || r.subject?.name?.toLowerCase().includes(q)
        || r.faculty?.name?.toLowerCase().includes(q)
        || String(r.subjectId).toLowerCase().includes(q);
      const matchStatus   = !filterStatus   || r.status === filterStatus;
      const matchCourse   = !filterCourse   || r.course?.name === filterCourse;
      const matchSemester = !filterSemester || String(r.semester) === String(filterSemester);
      return matchSearch && matchStatus && matchCourse && matchSemester;
    });
  }, [rows, search, filterStatus, filterCourse, filterSemester]);

  const counts = useMemo(() => ({
    total:      rows.length,
    approved:   rows.filter(r => r.status === "APPROVED").length,
    submitted:  rows.filter(r => r.status === "SUBMITTED").length,
    draft:      rows.filter(r => r.status === "DRAFT").length,
    returned:   rows.filter(r => r.status === "RETURNED").length,
    notStarted: rows.filter(r => r.status === "NOT_STARTED").length,
  }), [rows]);

  // Counts based on currently filtered rows (for PDF stats header)
  const filteredCounts = useMemo(() => ({
    total:      filtered.length,
    approved:   filtered.filter(r => r.status === "APPROVED").length,
    submitted:  filtered.filter(r => r.status === "SUBMITTED").length,
    draft:      filtered.filter(r => r.status === "DRAFT").length,
    returned:   filtered.filter(r => r.status === "RETURNED").length,
    notStarted: filtered.filter(r => r.status === "NOT_STARTED").length,
  }), [filtered]);

  const completionPct = counts.total
    ? Math.round((counts.approved / counts.total) * 100) : 0;

  const clearFilters = () => {
    setSearch(""); setFilterStatus(""); setFilterCourse(""); setFilterSemester("");
  };
  const hasFilters = search || filterStatus || filterCourse || filterSemester;

  const courseOptions   = useMemo(() => [...new Set(rows.map(r => r.course?.name).filter(Boolean))], [rows]);
  const semesterOptions = useMemo(() => [...new Set(rows.map(r => String(r.semester)).filter(Boolean))].sort(), [rows]);

  // Build human-readable filter label for PDF subtitle
  const filterLabel = useMemo(() => {
    const parts = [];
    if (filterStatus)   parts.push(`Status: ${STATUS_META[filterStatus]?.label ?? filterStatus}`);
    if (filterCourse)   parts.push(`Course: ${filterCourse}`);
    if (filterSemester) parts.push(`Sem: ${filterSemester}`);
    if (search)         parts.push(`Search: "${search}"`);
    return parts.length > 0 ? parts.join(" · ") : "All Submissions";
  }, [filterStatus, filterCourse, filterSemester, search]);

  const handleExportPDF = () => {
    exportOverviewPDF(filtered, filteredCounts, filterLabel);
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-gray-400 text-sm font-medium">Loading submissions…</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center flex-col gap-3">
      <p className="text-rose-500 font-bold">{error}</p>
      <button onClick={fetchSubmissions}
        className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700">
        Retry
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {/* Header */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200 shadow-sm z-30 transition-all duration-300 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Internal Marks — Admin Overview</h1>
            <p className="text-xs text-gray-400 mt-0.5">Monitor all faculty submissions · Academic Year 2024–25</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => onNavigate?.("setup")}
              className="h-9 px-4 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 flex items-center gap-2">
              <BookOpen size={15} /> Mark Setup
            </button>
          </div>
        </div>
      </header>

      <div className={` transition-all duration-300 `}>

        {/* Hero banner */}
        <div className="w-full px-8 py-8 relative overflow-hidden"
          style={{ background: "linear-gradient(135deg,#1e40af 0%,#3b82f6 60%,#6366f1 100%)" }}>
          <div className="absolute -top-10 -right-10 w-52 h-52 rounded-full bg-white/5 pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <h2 className="text-3xl font-black text-white tracking-tight">Internal Marks</h2>
              <p className="text-blue-200 text-sm mt-1">Track faculty submissions and approval status across all subjects.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {[
                { icon: <BookOpen size={18}/>,     label: "Total Subjects",  value: counts.total,     color: "bg-white/10"        },
                { icon: <CheckCircle2 size={18}/>, label: "Approved",        value: counts.approved,  color: "bg-emerald-500/20"  },
                { icon: <Clock size={18}/>,        label: "Pending Review",  value: counts.submitted, color: "bg-amber-400/20"    },
                { icon: <RotateCcw size={18}/>,    label: "Returned",        value: counts.returned,  color: "bg-rose-400/20"     },
              ].map(s => (
                <div key={s.label} className={`${s.color} border border-white/15 rounded-2xl px-5 py-3.5 flex items-center gap-3 min-w-[130px]`}>
                  <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center text-white shrink-0">{s.icon}</div>
                  <div>
                    <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest">{s.label}</p>
                    <p className="text-2xl font-black text-white leading-none">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative z-10 mt-5">
            <div className="flex justify-between mb-1.5">
              <span className="text-xs font-semibold text-blue-200">Overall Completion</span>
              <span className="text-xs font-black text-white">{counts.approved}/{counts.total} Approved</span>
            </div>
            <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full transition-all duration-700"
                style={{ width: `${completionPct}%` }} />
            </div>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-5">

          {/* Status filter chips */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label:"Approved",    count:counts.approved,   bg:"bg-emerald-50", text:"text-emerald-700", border:"border-emerald-200", dot:"bg-emerald-500", filter:"APPROVED"    },
              { label:"Submitted",   count:counts.submitted,  bg:"bg-blue-50",    text:"text-blue-700",    border:"border-blue-200",    dot:"bg-blue-500",    filter:"SUBMITTED"   },
              { label:"Draft",       count:counts.draft,      bg:"bg-amber-50",   text:"text-amber-700",   border:"border-amber-200",   dot:"bg-amber-400",   filter:"DRAFT"       },
              { label:"Returned",    count:counts.returned,   bg:"bg-rose-50",    text:"text-rose-700",    border:"border-rose-200",    dot:"bg-rose-500",    filter:"RETURNED"    },
              { label:"Not Started", count:counts.notStarted, bg:"bg-gray-50",    text:"text-gray-600",    border:"border-gray-200",    dot:"bg-gray-400",    filter:"NOT_STARTED" },
            ].map(s => (
              <button key={s.filter}
                onClick={() => setFilterStatus(filterStatus === s.filter ? "" : s.filter)}
                className={`rounded-2xl border-2 px-5 py-4 text-left transition-all duration-150 hover:shadow-sm active:scale-95
                  ${filterStatus === s.filter
                    ? `${s.border} ${s.bg} shadow-sm`
                    : "border-gray-100 bg-white hover:border-gray-200"}`}>
                <div className={`text-2xl font-black ${filterStatus === s.filter ? s.text : "text-gray-800"}`}>{s.count}</div>
                <div className={`flex items-center gap-1.5 mt-1 text-xs font-bold ${filterStatus === s.filter ? s.text : "text-gray-400"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />{s.label}
                </div>
              </button>
            ))}
          </div>

          {/* Search + filters bar */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search subject, faculty, subject ID…"
                  className="w-full h-10 pl-9 pr-4 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-400" />
              </div>
              <FilterSelect label="All Courses"   value={filterCourse}   onChange={setFilterCourse}   options={courseOptions}   />
              <FilterSelect label="All Semesters" value={filterSemester} onChange={setFilterSemester} options={semesterOptions} />
              <FilterSelect label="All Status"    value={filterStatus}   onChange={setFilterStatus}
                options={["APPROVED","SUBMITTED","DRAFT","RETURNED","NOT_STARTED"]} />
              {hasFilters && (
                <button onClick={clearFilters}
                  className="h-10 px-4 rounded-xl text-sm font-bold text-rose-500 hover:bg-rose-50 border border-rose-100 transition-colors">
                  Clear Filters
                </button>
              )}
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs text-gray-400 font-medium">{filtered.length} of {rows.length} results</span>
                {/* ── Export PDF Button ── */}
                <button
                  onClick={handleExportPDF}
                  disabled={filtered.length === 0}
                  className="h-10 px-4 rounded-xl bg-gray-900 text-white text-sm font-bold hover:bg-gray-700 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
                  <Download size={14} />
                  Export PDF {hasFilters && filtered.length < rows.length ? `(${filtered.length})` : ""}
                </button>
              </div>
            </div>

            {/* Active filter pills */}
            {hasFilters && (
              <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active:</span>
                {filterStatus && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-blue-50 text-blue-600 border border-blue-200 rounded-full px-2.5 py-0.5">
                    {STATUS_META[filterStatus]?.label}
                    <button onClick={() => setFilterStatus("")} className="ml-0.5 hover:text-blue-900">×</button>
                  </span>
                )}
                {filterCourse && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-full px-2.5 py-0.5">
                    {filterCourse}
                    <button onClick={() => setFilterCourse("")} className="ml-0.5 hover:text-indigo-900">×</button>
                  </span>
                )}
                {filterSemester && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-teal-50 text-teal-600 border border-teal-200 rounded-full px-2.5 py-0.5">
                    Sem {filterSemester}
                    <button onClick={() => setFilterSemester("")} className="ml-0.5 hover:text-teal-900">×</button>
                  </span>
                )}
                {search && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-gray-100 text-gray-600 border border-gray-200 rounded-full px-2.5 py-0.5">
                    "{search}"
                    <button onClick={() => setSearch("")} className="ml-0.5 hover:text-gray-900">×</button>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart2 size={16} className="text-blue-500" />
                <h3 className="font-black text-sm text-gray-700 uppercase tracking-widest">All Submissions</h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400 font-medium">{filtered.length} entries</span>
                {/* Second export button in table header */}
                <button
                  onClick={handleExportPDF}
                  disabled={filtered.length === 0}
                  className="h-8 px-3 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 flex items-center gap-1.5 disabled:opacity-40">
                  <Download size={13}/> PDF
                </button>
              </div>
            </div>

            {/* Column headers */}
            <div className="grid px-6 py-3 bg-gray-50 border-b border-gray-100 text-[11px] font-black text-gray-400 uppercase tracking-widest"
              style={{ gridTemplateColumns: "80px 2fr 1.5fr 1fr 1fr 1fr 1.2fr 1fr" }}>
              <div>Sub ID</div>
              <div>Subject Name</div>
              <div>Faculty</div>
              <div>Division</div>
              <div>Semester</div>
              <div>Course</div>
              <div>Status</div>
              <div className="text-right">Actions</div>
            </div>

            {filtered.length === 0 ? (
              <div className="py-20 text-center">
                <FileText size={40} className="mx-auto text-gray-200 mb-3" />
                <p className="font-bold text-gray-400">No records match your filters</p>
                {hasFilters && (
                  <button onClick={clearFilters}
                    className="mt-3 text-sm text-blue-500 font-semibold hover:underline">
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              filtered.map(r => (
                <div key={r.id}
                  className="grid px-6 py-4 items-center border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors"
                  style={{ gridTemplateColumns: "80px 2fr 1.5fr 1fr 1fr 1fr 1.2fr 1fr" }}>

                  <div>
                    <span className="inline-block bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-black px-2.5 py-1 rounded-lg">
                      {r.subjectId}
                    </span>
                  </div>

                  <div>
                    <p className="font-bold text-sm text-gray-900 leading-snug">{r.subject?.name ?? r.subjectName ?? "—"}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{r.course?.name ?? "—"}</p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center text-xs font-black text-blue-700 shrink-0">
                      {(r.faculty?.name ?? r.facultyName ?? "")
                        .split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "—"}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800 leading-snug">{r.faculty?.name ?? r.facultyName ?? "Unassigned"}</p>
                      <p className="text-xs text-gray-400">{r.faculty?.dept ?? r.department ?? ""}</p>
                    </div>
                  </div>

                  <div><span className="font-black text-sm text-gray-700">Div {r.division}</span></div>
                  <div className="text-sm text-gray-600 font-medium">Sem {r.semester}</div>
                  <div className="text-sm text-gray-600 font-medium">{r.course?.name ?? "—"}</div>

                  <div>
                    <StatusChip status={r.status} />
                    {r.status === "RETURNED" && r.returnNote && (
                      <p className="text-[10px] text-rose-400 mt-1 font-medium truncate max-w-[140px]" title={r.returnNote}>
                        ↩ {r.returnNote}
                      </p>
                    )}
                    {r.submittedAt && (
                      <p className="text-[10px] text-gray-400 mt-0.5">{r.submittedAt}</p>
                    )}
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => onNavigate?.("detail", r)}
                      className="h-8 w-8 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all"
                      title="View Details">
                      <Eye size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      </div>
    </div>
  );
} 