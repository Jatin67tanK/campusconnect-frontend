import React, { useMemo, useState, useEffect } from "react";
import { Search, SlidersHorizontal, X, Download } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

const TRANSACTIONS = ["Cash", "Online", "Cheque"];

/* ── Load jsPDF + autoTable from CDN once ───────────────────────────── */
function loadJsPDF() {
  return new Promise((resolve) => {
    if (window.jspdf?.jsPDF) { resolve(); return; }
    const s1 = document.createElement("script");
    s1.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    s1.onload = () => {
      const s2 = document.createElement("script");
      s2.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js";
      s2.onload = resolve;
      document.head.appendChild(s2);
    };
    document.head.appendChild(s1);
  });
}

export default function FeeManagement() {
  const { open } = useSidebar();

  const [fees,      setFees]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [updating,  setUpdating]  = useState(null);
  const [exporting, setExporting] = useState(false);
  const [toast,     setToast]     = useState(null);

  /* ── Filters ─────────────────────────────────────────────────────── */
  const [query,          setQuery]          = useState("");
  const [statusFilter,   setStatusFilter]   = useState("ALL");
  const [courseFilter,   setCourseFilter]   = useState("ALL");
  const [semesterFilter, setSemesterFilter] = useState("ALL");
  const [showFilters,    setShowFilters]    = useState(false);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  /* ── Fetch ───────────────────────────────────────────────────────── */
  const fetchFees = async () => {
    try {
      setLoading(true);
      const res = await api.get("admin/fees");
      setFees(res.data.data || []);
    } catch {
      showToast("error", "Failed to load fee records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchFees(); }, []);

  /* ── Dynamic filter options ──────────────────────────────────────── */
  const courseOptions = useMemo(() => {
    const set = new Set(fees.map((f) => f.student?.classMaster?.course?.courseName).filter(Boolean));
    return ["ALL", ...Array.from(set).sort()];
  }, [fees]);

  const semesterOptions = useMemo(() => {
    const set = new Set(fees.map((f) => f.student?.classMaster?.semester).filter((s) => s != null));
    return ["ALL", ...Array.from(set).sort((a, b) => a - b)];
  }, [fees]);

  /* ── Filtered list ───────────────────────────────────────────────── */
  const filteredFees = useMemo(() => {
    return fees.filter((f) => {
      const fullName = `${f.student?.firstName ?? ""} ${f.student?.lastName ?? ""}`.toLowerCase();
      const rollNo   = String(f.student?.rollNo ?? "");
      const matchSearch   = !query || fullName.includes(query.toLowerCase()) || rollNo.includes(query);
      const matchStatus   = statusFilter   === "ALL" || f.feeStatus === statusFilter;
      const matchCourse   = courseFilter   === "ALL" || f.student?.classMaster?.course?.courseName === courseFilter;
      const matchSemester = semesterFilter === "ALL" || String(f.student?.classMaster?.semester) === String(semesterFilter);
      return matchSearch && matchStatus && matchCourse && matchSemester;
    });
  }, [fees, query, statusFilter, courseFilter, semesterFilter]);

  const activeFilterCount = [
    statusFilter   !== "ALL",
    courseFilter   !== "ALL",
    semesterFilter !== "ALL",
  ].filter(Boolean).length;

  const clearFilters = () => {
    setStatusFilter("ALL");
    setCourseFilter("ALL");
    setSemesterFilter("ALL");
    setQuery("");
  };

  /* ── Summary ─────────────────────────────────────────────────────── */
  const totalFees    = fees.length;
  const paidCount    = fees.filter((f) => f.feeStatus === "PAID").length;
  const pendingCount = totalFees - paidCount;

  /* ── Transaction update ──────────────────────────────────────────── */
  const handleTransactionChange = async (feeId, transactionType) => {
    try {
      setUpdating(feeId);
      await api.put(`admin/fee/${feeId}/status`, {
        feeStatus: "PAID",
        transactionType: transactionType.toUpperCase(),
      });
      setFees((prev) =>
        prev.map((f) =>
          f.feeId === feeId
            ? { ...f, feeStatus: "PAID", transactionType: transactionType.toUpperCase() }
            : f
        )
      );
      showToast("success", "Fee marked as paid.");
    } catch {
      showToast("error", "Failed to update fee status.");
      fetchFees();
    } finally {
      setUpdating(null);
    }
  };

  const formatTransaction = (t) => {
    if (!t) return "—";
    const map = { ONLINE: "Online", CASH: "Cash", CHEQUE: "Cheque" };
    return map[t.toUpperCase()] ?? t;
  };

  /* ── Filter label for PDF subtitle ──────────────────────────────── */
  const buildFilterLabel = () => {
    const parts = [];
    if (query)                    parts.push(`Search: "${query}"`);
    if (statusFilter !== "ALL")   parts.push(`Status: ${statusFilter === "PAID" ? "Paid" : "Pending"}`);
    if (courseFilter !== "ALL")   parts.push(`Course: ${courseFilter}`);
    if (semesterFilter !== "ALL") parts.push(`Semester: ${semesterFilter}`);
    return parts.length ? parts.join("  |  ") : "All Records";
  };

  /* ── PDF Download ────────────────────────────────────────────────── */
  const handleDownloadPDF = async () => {
    if (filteredFees.length === 0) { showToast("error", "No records to export."); return; }
    setExporting(true);
    try {
      await loadJsPDF();
      const { jsPDF } = window.jspdf;
      const doc   = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const now   = new Date();
      const dateStr = now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
      const timeStr = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

      /* Header band */
      doc.setFillColor(30, 64, 175);
      doc.rect(0, 0, pageW, 52, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("Campus EduApp", 36, 22);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("Fee Collection Report", 36, 38);
      doc.setFontSize(9);
      doc.text(`Generated: ${dateStr}  ${timeStr}`, pageW - 36, 22, { align: "right" });
      doc.text(`Records: ${filteredFees.length}`, pageW - 36, 38, { align: "right" });

      /* Filter info band */
      doc.setFillColor(239, 246, 255);
      doc.rect(0, 52, pageW, 22, "F");
      doc.setTextColor(30, 64, 175);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8.5);
      doc.text(`Filter: ${buildFilterLabel()}`, 36, 66);

      /* Summary boxes */
      const paid     = filteredFees.filter((f) => f.feeStatus === "PAID").length;
      const pending  = filteredFees.length - paid;
      const totalAmt = filteredFees.reduce((s, f) => s + (f.feeAmount ?? 0), 0);
      const summaryY = 86;
      const boxW     = (pageW - 72) / 4;
      [
        { label: "Total Students", value: String(filteredFees.length) },
        { label: "Paid",           value: String(paid) },
        { label: "Pending",        value: String(pending) },
        { label: "Total Fee",      value: `Rs ${totalAmt.toLocaleString("en-IN")}` },
      ].forEach((item, i) => {
        const x = 36 + i * (boxW + 6);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(x, summaryY, boxW, 30, 3, 3, "FD");
        doc.setTextColor(100, 116, 139);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.text(item.label, x + boxW / 2, summaryY + 11, { align: "center" });
        doc.setTextColor(15, 23, 42);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text(item.value, x + boxW / 2, summaryY + 24, { align: "center" });
      });

      /* Table */
      const rows = filteredFees.map((f, idx) => [
        idx + 1,
        f.student?.rollNo ?? "—",
        `${f.student?.firstName ?? ""} ${f.student?.lastName ?? ""}`.trim() || "—",
        f.student?.phone ?? "—",
        f.student?.classMaster?.course?.courseName ?? "—",
        f.student?.classMaster?.semester != null ? `Sem ${f.student.classMaster.semester}` : "—",
        f.student?.classMaster?.section ?? "—",
        `Rs ${(f.feeAmount ?? 0).toLocaleString("en-IN")}`,
        formatTransaction(f.transactionType),
        f.feeStatus === "PAID" ? "Paid" : "Pending",
      ]);

      doc.autoTable({
        startY: summaryY + 42,
        head: [["#", "Roll No", "Student Name", "Mobile", "Course", "Semester", "Section", "Fee Amount", "Transaction", "Status"]],
        body: rows,
        foot: [["", "", "", "", "", "", "TOTAL", `Rs ${totalAmt.toLocaleString("en-IN")}`, "", `Paid: ${paid} / ${filteredFees.length}`]],
        showFoot: "lastPage",
        margin: { left: 36, right: 36 },
        styles: {
          fontSize: 8,
          cellPadding: { top: 5, bottom: 5, left: 6, right: 6 },
          font: "helvetica",
          textColor: [15, 23, 42],
          lineColor: [226, 232, 240],
          lineWidth: 0.4,
        },
        headStyles: {
          fillColor: [30, 64, 175],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 8,
        },
        footStyles: {
          fillColor: [241, 245, 249],
          textColor: [30, 64, 175],
          fontStyle: "bold",
          fontSize: 8,
        },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: {
          0: { halign: "center", cellWidth: 22 },
          1: { cellWidth: 52 },
          2: { cellWidth: 90 },
          3: { cellWidth: 68 },
          4: { cellWidth: 80 },
          5: { halign: "center", cellWidth: 50 },
          6: { halign: "center", cellWidth: 42 },
          7: { halign: "right",  cellWidth: 62 },
          8: { halign: "center", cellWidth: 54 },
          9: { halign: "center", cellWidth: 46 },
        },
        didDrawCell: (data) => {
          if (data.section === "body" && data.column.index === 9) {
            const isPaid = data.cell.raw === "Paid";
            doc.setTextColor(isPaid ? 21 : 220, isPaid ? 128 : 38, isPaid ? 61 : 38);
          }
        },
        didDrawPage: () => {
          const pg  = doc.internal.getCurrentPageInfo().pageNumber;
          const tot = doc.internal.getNumberOfPages();
          doc.setFontSize(7.5);
          doc.setTextColor(148, 163, 184);
          doc.setFont("helvetica", "normal");
          doc.text(`Page ${pg} of ${tot}`, pageW / 2, pageH - 14, { align: "center" });
          doc.text("Campus EduApp — Confidential", 36, pageH - 14);
        },
      });

      /* File name */
      const slug = [
        statusFilter   !== "ALL" ? statusFilter.toLowerCase() : "",
        courseFilter   !== "ALL" ? courseFilter.replace(/\s+/g, "-").toLowerCase() : "",
        semesterFilter !== "ALL" ? `sem${semesterFilter}` : "",
      ].filter(Boolean).join("_") || "all";

      doc.save(`fee-report_${slug}_${now.toISOString().slice(0, 10)}.pdf`);
      showToast("success", "PDF downloaded successfully.");
    } catch (err) {
      console.error(err);
      showToast("error", "Failed to generate PDF.");
    } finally {
      setExporting(false);
    }
  };

  /* ── Render ──────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* TOAST */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium
          ${toast.type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"}`}>
          {toast.msg}
        </div>
      )}

      {/* HEADER */}
      <header className={`fixed top-0 right-0 z-40 h-16 bg-white border-b transition-all duration-300 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-6 flex items-center gap-4">
          <div className="shrink-0">
            <h1 className="text-xl font-bold text-gray-900">Fee Management</h1>
            <p className="text-xs text-gray-500">Monitor and update student fee payments</p>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {/* Search */}
            <div className="relative w-72 hidden lg:block">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name or roll number…"
                className="w-full h-10 rounded-xl border bg-gray-50 pl-10 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              {query && (
                <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Filters button */}
            <button
              onClick={() => setShowFilters((p) => !p)}
              className={`relative h-10 px-4 rounded-xl border text-sm font-medium flex items-center gap-2 transition
                ${showFilters ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 hover:bg-gray-50"}`}
            >
              <SlidersHorizontal size={15} />
              Filters
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Download PDF */}
            <button
              onClick={handleDownloadPDF}
              disabled={exporting || loading}
              className="h-10 px-4 rounded-xl bg-green-600 text-white text-sm font-medium flex items-center gap-2 hover:bg-green-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {exporting ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Exporting…
                </>
              ) : (
                <>
                  <Download size={15} />
                  Download PDF
                  {(activeFilterCount > 0 || query) && (
                    <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px]">filtered</span>
                  )}
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className={`pt-20 px-6 pb-10 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <SummaryCard label="Total Students" value={totalFees}    color="blue"  />
          <SummaryCard label="Paid"            value={paidCount}    color="green" />
          <SummaryCard label="Pending"         value={pendingCount} color="red"   />
        </div>

        {/* FILTER BAR */}
        {showFilters && (
          <div className="bg-white border rounded-2xl px-5 py-4 mb-5 flex flex-wrap items-end gap-4">
            <FilterSelect
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "ALL",     label: "All Status" },
                { value: "PAID",    label: "Paid" },
                { value: "PENDING", label: "Pending" },
              ]}
            />
            <FilterSelect
              label="Course"
              value={courseFilter}
              onChange={setCourseFilter}
              options={courseOptions.map((c) => ({ value: c, label: c === "ALL" ? "All Courses" : c }))}
            />
            <FilterSelect
              label="Semester"
              value={semesterFilter}
              onChange={setSemesterFilter}
              options={semesterOptions.map((s) => ({ value: String(s), label: s === "ALL" ? "All Semesters" : `Semester ${s}` }))}
            />
            {(activeFilterCount > 0 || query) && (
              <button
                onClick={clearFilters}
                className="h-10 px-4 rounded-xl border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition flex items-center gap-1.5"
              >
                <X size={13} /> Clear All
              </button>
            )}
            <p className="ml-auto text-sm text-gray-400 self-center">
              Showing <span className="font-semibold text-gray-700">{filteredFees.length}</span> of {totalFees} records
            </p>
          </div>
        )}

        {/* TABLE */}
        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wide">
              <tr>
                <th className="px-6 py-3.5 text-left">Roll No</th>
                <th className="px-6 py-3.5 text-left">Student Name</th>
                <th className="px-6 py-3.5 text-left">Course</th>
                <th className="px-6 py-3.5 text-left">Semester</th>
                <th className="px-6 py-3.5 text-left">Fee Amount</th>
                <th className="px-6 py-3.5 text-left">Transaction</th>
                <th className="px-6 py-3.5 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 bg-gray-100 rounded animate-pulse w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filteredFees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-gray-400">
                    No fee records match your filters.
                  </td>
                </tr>
              ) : (
                filteredFees.map((f) => {
                  const isPaid = f.feeStatus === "PAID";
                  return (
                    <tr key={f.feeId} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-800">{f.student?.rollNo ?? "—"}</td>
                      <td className="px-6 py-4 text-gray-800">{f.student?.firstName} {f.student?.lastName}</td>
                      <td className="px-6 py-4 text-gray-600">{f.student?.classMaster?.course?.courseName ?? "—"}</td>
                      <td className="px-6 py-4 text-gray-600">
                        {f.student?.classMaster?.semester ? `Sem ${f.student.classMaster.semester}` : "—"}
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-800">
                        ₹{f.feeAmount?.toFixed(2) ?? "0.00"}
                      </td>

                      <td className="px-6 py-4">
                        {isPaid ? (
                          <span className="px-3 py-1 rounded-lg bg-gray-100 text-gray-600 text-xs font-medium">
                            {formatTransaction(f.transactionType)}
                          </span>
                        ) : (
                          <select
                            defaultValue=""
                            disabled={updating === f.feeId}
                            onChange={(e) => { if (e.target.value) handleTransactionChange(f.feeId, e.target.value); }}
                            className="h-9 rounded-lg border border-gray-300 px-2 text-sm bg-white disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
                          >
                            <option value="" disabled>Mark as paid</option>
                            {TRANSACTIONS.map((t) => (
                              <option key={t} value={t}>{t}</option>
                            ))}
                          </select>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
                          ${isPaid ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? "bg-green-500" : "bg-red-500"}`} />
                          {isPaid ? "Paid" : "Pending"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

function SummaryCard({ label, value, color }) {
  const colors = {
    blue:  "bg-blue-50  text-blue-700  border-blue-100",
    green: "bg-green-50 text-green-700 border-green-100",
    red:   "bg-red-50   text-red-600   border-red-100",
  };
  return (
    <div className={`rounded-2xl border px-5 py-4 ${colors[color]}`}>
      <p className="text-xs font-medium uppercase tracking-wide opacity-70 mb-1">{label}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-xl border border-gray-300 px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 min-w-[150px]"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}