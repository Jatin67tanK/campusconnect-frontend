import { useEffect, useState } from "react";
import { Download, FileText } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function StudentAssignments() {
  const { open }      = useSidebar();
  const [assignments, setAssignments] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");

  useEffect(() => {
    api.get("student/assignments")
      .then((r) => setAssignments(r.data.data || []))
      .catch((err) => setError(err.response?.data?.message || "Failed to load assignments"))
      .finally(() => setLoading(false));
  }, []);

  const urgentCount = assignments.filter((a) => a.urgent).length;

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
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
            <h1 className="text-lg font-bold tracking-tight text-gray-900">Assignments</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Your pending tasks and submissions.
            </p>
          </div>
          {!loading && urgentCount > 0 && (
            <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
              bg-rose-50 text-rose-500 border border-rose-200 rounded-full px-4 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              {urgentCount} Urgent
            </span>
          )}
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className={`transition-all duration-300 pt-16 min-h-screen flex flex-col
        ${open ? "ml-64" : "ml-20"}`}>
        <div className="flex-1 flex flex-col px-8 py-8 gap-6">

          {/* PAGE TITLE */}
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Assignments
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {loading ? "Loading…" : `${assignments.length} assigned · Academic Year 2023–24`}
              </p>
            </div>
          </div>

          {/* ── LOADING ── */}
          {loading ? (
            <div className="flex flex-col gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-200
                  border-t-4 border-t-gray-200 p-6 h-36 animate-pulse shadow-sm" />
              ))}
            </div>

          /* ── ERROR ── */
          ) : error ? (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6
              text-rose-600 text-sm font-medium">
              {error}
            </div>

          /* ── EMPTY ── */
          ) : assignments.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-indigo-500 shadow-sm p-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100
                flex items-center justify-center mx-auto mb-4">
                <FileText size={26} className="text-indigo-300" />
              </div>
              <p className="font-bold text-gray-600 text-sm">No assignments yet</p>
              <p className="text-gray-400 text-xs mt-1">
                Your faculty hasn't uploaded any assignments yet.
              </p>
            </div>

          /* ── LIST ── */
          ) : (
            <div className="flex flex-col gap-4">
              {assignments.map((a, i) => {
                const overdue = a.urgent || isOverdue(a.dueDate);
                return (
                  <div
                    key={a.assignmentId ?? i}
                    className={`bg-white rounded-2xl border border-gray-200 border-t-4
                      shadow-sm hover:shadow-md transition-shadow duration-200
                      ${overdue ? "border-t-rose-500" : "border-t-indigo-500"}`}
                  >
                    <div className="p-6 flex flex-col md:flex-row
                      md:items-center md:justify-between gap-5">

                      {/* LEFT */}
                      <div className="flex-1 min-w-0">

                        {/* Title + urgent badge */}
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h2 className="font-bold text-gray-900 text-base leading-snug">
                            {a.title || a.assignmentTitle}
                          </h2>
                          {overdue && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5
                              rounded-full text-[10px] font-bold
                              bg-rose-50 text-rose-500 border border-rose-200">
                              <span className="w-1 h-1 rounded-full bg-rose-500 animate-pulse" />
                              {a.urgent ? "Urgent" : "Overdue"}
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-gray-500 mb-4">
                          Subject:{" "}
                          <span className="font-semibold text-gray-700">{a.subjectName}</span>
                        </p>

                        {/* Meta grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <InfoItem
                            label="Assigned"
                            value={a.assignedDate ? formatDate(a.assignedDate) : "—"}
                          />
                          <InfoItem
                            label="Due Date"
                            value={a.dueDate ? formatDate(a.dueDate) : "—"}
                            danger={overdue}
                          />
                          <InfoItem
                            label="Faculty"
                            value={a.facultyName || "—"}
                          />
                        </div>
                      </div>

                      {/* DOWNLOAD / NO FILE */}
                      {a.filePath ? (
                          <a
                            href={a.filePath}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 bg-indigo-600 text-white
                              px-5 py-3 rounded-xl font-semibold text-sm shadow-sm
                              hover:bg-indigo-700 active:scale-95 transition-all duration-150
                              whitespace-nowrap shrink-0"
                          >
                            <Download size={15} />
                            Download
                          </a>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-xs font-bold
                          text-gray-400 border border-gray-200 bg-gray-50
                          px-4 py-2.5 rounded-xl shrink-0">
                          <FileText size={13} />
                          No file attached
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

/* ── INFO ITEM ── */
function InfoItem({ label, value, danger }) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
        {label}
      </p>
      <p className={`text-sm font-semibold ${danger ? "text-rose-500" : "text-gray-800"}`}>
        {value}
      </p>
    </div>
  );
}