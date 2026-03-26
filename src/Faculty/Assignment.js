import React, { useState, useEffect, useMemo } from "react";
import {
  MdAdd,
  MdFilterList,
  MdUploadFile,
  MdVisibility,
  MdSearch,
  MdCalendarToday,
  MdDeleteOutline,
  MdClose,
  MdDownload,
  MdArrowBack,
  MdBook,
  MdDescription,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";
import * as facultyApi from "../api/facultyApi";

/* ─────────────────────────────────────────────
   VIEW MODAL
───────────────────────────────────────────── */
function ViewModal({ assignment, onClose }) {
  if (!assignment) return null;

const handleDownload = () => {
  if (!assignment.filePath) {
    alert("No file available for download.");
    return;
  }

  const BASE_URL = "http://localhost:8080";
  
  // filePath is now the raw path: "uploads/assignments/uuid_file.pdf"
  const relativePath = assignment.filePath
    .replace(/^uploads\//, "")  // → "assignments/uuid_file.pdf"
    .replace(/^\/+/, "");        // remove any leading slashes

  const url = `${BASE_URL}/files/${relativePath}`;
  // Result: http://localhost:8080/files/assignments/uuid_file.pdf

  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.download = assignment.assignmentTitle || assignment.title || "assignment";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

  const dueDate = assignment.dueDate
    ? new Date(assignment.dueDate).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "No date set";

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isOverdue = assignment.dueDate && new Date(assignment.dueDate) < today;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in">
        {/* Modal Header */}
        <div className="bg-violet-600 px-6 py-5 flex items-start justify-between">
          <div>
            <p className="text-violet-200 text-[10px] font-bold uppercase tracking-widest mb-1">
              Assignment Details
            </p>
            <h2 className="text-white font-extrabold text-lg leading-tight">
              {assignment.assignmentTitle || assignment.title || "Untitled"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center
              justify-center text-white transition shrink-0 mt-0.5"
          >
            <MdClose size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex flex-col gap-4">
          {/* Subject & Class */}
          <div className="flex gap-3">
            <div className="flex-1 bg-violet-50 border border-violet-100 rounded-xl p-4">
              <p className="text-[10px] font-bold text-violet-400 uppercase tracking-widest mb-1">
                Subject
              </p>
              <p className="text-sm font-semibold text-gray-800">
                {assignment.subjectName || "—"}
              </p>
            </div>
            {assignment.className && (
              <div className="flex-1 bg-indigo-50 border border-indigo-100 rounded-xl p-4">
                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">
                  Class
                </p>
                <p className="text-sm font-semibold text-gray-800">{assignment.className}</p>
              </div>
            )}
          </div>

          {/* Due Date */}
          <div
            className={`rounded-xl p-4 border ${
              isOverdue
                ? "bg-rose-50 border-rose-200"
                : "bg-emerald-50 border-emerald-200"
            }`}
          >
            <p
              className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${
                isOverdue ? "text-rose-400" : "text-emerald-500"
              }`}
            >
              {isOverdue ? "⚠ Overdue" : "✓ Upcoming"}
            </p>
            <div className="flex items-center gap-2">
              <MdCalendarToday
                size={14}
                className={isOverdue ? "text-rose-500" : "text-emerald-600"}
              />
              <p className={`text-sm font-semibold ${isOverdue ? "text-rose-700" : "text-emerald-700"}`}>
                {dueDate}
              </p>
            </div>
          </div>

          {/* Description */}
          {assignment.description && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                Instructions
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">{assignment.description}</p>
            </div>
          )}

          {/* File info */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
              <MdDescription className="text-violet-600" size={18} />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Attached File
              </p>
              <p className="text-sm font-semibold text-gray-800 truncate">
                {assignment.filePath
                  ? assignment.filePath.split("/").pop()
                  : "No file attached"}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold
              text-gray-600 hover:bg-gray-50 transition"
          >
            Close
          </button>
          <button
            onClick={handleDownload}
            className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold
              flex items-center justify-center gap-2 hover:bg-violet-700 active:scale-95
              transition-all shadow-sm"
          >
            <MdDownload size={16} />
            Download File
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   ALL ASSIGNMENTS VIEW
───────────────────────────────────────────── */
function AllAssignmentsView({ list, onBack, onView, onDelete, badgeStyle, badgeLabel }) {
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Unique subjects from list
  const subjects = useMemo(() => {
    const map = {};
    list.forEach((a) => {
      if (a.subjectId && a.subjectName) map[a.subjectId] = a.subjectName;
    });
    return Object.entries(map).map(([id, name]) => ({ id, name }));
  }, [list]);

  const filtered = useMemo(() => {
    return list.filter((item) => {
      const t = (item.assignmentTitle || item.title || "").toLowerCase();
      const matchSearch = t.includes(search.toLowerCase());
      const matchSubject =
        subjectFilter === "all" || String(item.subjectId) === subjectFilter;
      if (!item.dueDate) return matchSearch && matchSubject;
      const d = new Date(item.dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const overdue = d < today;
      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && !overdue) ||
        (statusFilter === "overdue" && overdue);
      return matchSearch && matchSubject && matchStatus;
    });
  }, [list, search, subjectFilter, statusFilter]);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 border-t-4 border-t-violet-500
      shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center
              justify-center transition active:scale-95"
          >
            <MdArrowBack size={16} className="text-gray-600" />
          </button>
          <div>
            <h2 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
              All Assignments
            </h2>
            <p className="text-[10px] text-gray-400 mt-0.5">{filtered.length} results</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex flex-wrap gap-3 items-end">
        {/* Search */}
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl
          px-3 py-2 focus-within:ring-2 focus-within:ring-violet-300 transition min-w-[200px]">
          <MdSearch className="text-gray-400" size={15} />
          <input
            type="text"
            placeholder="Search assignments..."
            className="bg-transparent text-sm text-gray-700 placeholder-gray-300 focus:outline-none w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Subject */}
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700
            bg-white focus:outline-none focus:ring-2 focus:ring-violet-400 transition"
        >
          <option value="all">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        {/* Status */}
        <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200 gap-1">
          {["all", "active", "overdue"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase
                ${statusFilter === s
                  ? "bg-white text-violet-600 shadow-sm"
                  : "text-gray-400 hover:text-gray-600"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table Header */}
      <div className="grid grid-cols-12 px-6 py-3 text-[10px] font-bold text-gray-400
        uppercase tracking-widest border-b border-gray-100 bg-gray-50">
        <div className="col-span-4">Title</div>
        <div className="col-span-3">Subject</div>
        <div className="col-span-3">Deadline</div>
        <div className="col-span-2 text-right">Actions</div>
      </div>

      {/* Rows */}
      <div className="overflow-y-auto max-h-[520px]">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-6">
            <div className="w-14 h-14 rounded-2xl bg-violet-50 border border-violet-100
              flex items-center justify-center mb-4">
              <MdFilterList className="text-violet-300" size={26} />
            </div>
            <p className="font-bold text-gray-600 text-sm">No assignments found</p>
            <p className="text-gray-400 text-xs mt-1">Try adjusting your filters.</p>
          </div>
        ) : (
          filtered.map((a, i) => (
            <div
              key={a.assignmentId ?? i}
              className={`grid grid-cols-12 items-center px-6 py-4 hover:bg-gray-50
                transition-colors duration-150
                ${i !== filtered.length - 1 ? "border-b border-gray-100" : ""}`}
            >
              <div className="col-span-4 pr-2">
                <p className="font-semibold text-gray-900 text-sm truncate">
                  {a.assignmentTitle || a.title}
                </p>
                <p className="text-xs text-gray-400 truncate mt-0.5">
                  {a.description || "No description"}
                </p>
              </div>
              <div className="col-span-3">
                <p className="text-sm text-gray-700 font-medium">{a.subjectName || "—"}</p>
                {a.className && (
                  <p className="text-[10px] text-violet-500 font-bold uppercase mt-0.5">
                    {a.className}
                  </p>
                )}
              </div>
              <div className="col-span-3">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border
                  ${badgeStyle(a.dueDate)}`}>
                  {a.dueDate
                    ? new Date(a.dueDate).toLocaleDateString("en-US", {
                        month: "short", day: "numeric", year: "numeric",
                      })
                    : "No date"}
                </span>
                <p className={`text-[10px] font-bold mt-1
                  ${badgeStyle(a.dueDate).includes("rose") ? "text-rose-400" : "text-emerald-500"}`}>
                  {badgeLabel(a.dueDate)}
                </p>
              </div>
              <div className="col-span-2 flex justify-end gap-1.5">
                <button
                  onClick={() => onView(a)}
                  className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center
                    hover:bg-violet-200 active:scale-95 transition-all"
                >
                  <MdVisibility className="text-violet-600" size={15} />
                </button>
                <button
                  onClick={() => onDelete(a.assignmentId)}
                  className="w-7 h-7 rounded-lg bg-rose-50 flex items-center justify-center
                    hover:bg-rose-100 active:scale-95 transition-all"
                >
                  <MdDeleteOutline className="text-rose-500" size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
const RECENT_LIMIT = 5;

export default function Assignments() {
  const { open } = useSidebar();

  // Data states
  const [subjects,  setSubjects]  = useState([]);
  const [list,      setList]      = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [uploading, setUploading] = useState(false);

  // Form states
  const [subject, setSubject] = useState("");
  const [title,   setTitle]   = useState("");
  const [desc,    setDesc]    = useState("");
  const [due,     setDue]     = useState("");
  const [file,    setFile]    = useState(null);

  // Filter states (for header search)
  const [searchQuery,   setSearchQuery]   = useState("");
  const [filterSubject, setFilterSubject] = useState("all");
  const [statusFilter,  setStatusFilter]  = useState("all");

  // UI states
  const [viewAssignment, setViewAssignment] = useState(null); // modal
  const [showAll,        setShowAll]        = useState(false); // full view

  useEffect(() => {
    const initData = async () => {
      try {
        const subData = await facultyApi.getFacultySubjects();
        if (Array.isArray(subData)) setSubjects(subData);
        fetchAssignments();
      } catch (error) {
        console.error("Init error:", error);
      }
    };
    initData();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await facultyApi.getMyAssignments();
      if (response.status === "SUCCESS" && Array.isArray(response.data)) {
        setList(response.data);
      }
    } catch (error) {
      console.error("Error fetching assignments:", error);
    } finally {
      setLoading(false);
    }
  };

  const submit = async () => {
    if (!title || !due || !file || !subject)
      return alert("Please fill all required fields (Subject, Title, Due Date, and File)");
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("assignmentTitle", title);
      formData.append("description", desc);
      formData.append("dueDate", due);
      formData.append("subjectId", subject);
      formData.append("file", file);
      const response = await facultyApi.createAssignment(formData);
      if (response.status === "SUCCESS") {
        alert("Assignment uploaded successfully!");
        resetForm();
        fetchAssignments();
      } else {
        alert(response.message || "Failed to upload assignment");
      }
    } catch (error) {
      console.error("Upload Error:", error);
      alert("Error uploading assignment. Check file size or data format.");
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setTitle(""); setDesc(""); setDue(""); setFile(null); setSubject("");
  };

  // ── DELETE ──
  const handleDelete = async (assignmentId) => {
    if (!assignmentId) return alert("Invalid assignment ID.");
    if (!window.confirm("Are you sure you want to delete this assignment?")) return;
    try {
      const response = await facultyApi.deleteAssignment(assignmentId);
      if (response.status === "SUCCESS") {
        setList((prev) => prev.filter((a) => a.assignmentId !== assignmentId));
      } else {
        alert(response.message || "Failed to delete assignment.");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Error deleting assignment.");
    }
  };

  // ── FILTERED LIST (for filter bar + header search) ──
  const filteredList = useMemo(() => {
    return list.filter((item) => {
      const assignmentTitle = item?.assignmentTitle || item?.title || "";
      const matchesSearch   = assignmentTitle.toLowerCase().includes(searchQuery.toLowerCase());

      // FIX: compare as strings
      const subjectId      = String(item?.subjectId ?? "");
      const matchesSubject = filterSubject === "all" || subjectId === String(filterSubject);

      if (!item?.dueDate) return matchesSearch && matchesSubject;
      const d     = new Date(item.dueDate);
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const isOverdue = d < today;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active"  && !isOverdue) ||
        (statusFilter === "overdue" &&  isOverdue);
      return matchesSearch && matchesSubject && matchesStatus;
    });
  }, [list, searchQuery, filterSubject, statusFilter]);

  // Only show 5 most recent
  const recentList = useMemo(() => filteredList.slice(0, RECENT_LIMIT), [filteredList]);

  const badgeStyle = (date) => {
    if (!date) return "bg-gray-50 text-gray-400 border-gray-200";
    const d = new Date(date); const today = new Date(); today.setHours(0, 0, 0, 0);
    return d < today
      ? "bg-rose-50 text-rose-500 border-rose-200"
      : "bg-emerald-50 text-emerald-600 border-emerald-200";
  };
  const badgeLabel = (date) => {
    if (!date) return "No date";
    const d = new Date(date); const today = new Date(); today.setHours(0, 0, 0, 0);
    return d < today ? "Overdue" : "Upcoming";
  };

  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {/* ── VIEW MODAL ── */}
      {viewAssignment && (
        <ViewModal
          assignment={viewAssignment}
          onClose={() => setViewAssignment(null)}
        />
      )}

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">Assignments</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Create and manage assignments subject-wise.
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200
              rounded-xl px-4 py-2 focus-within:ring-2 focus-within:ring-violet-300 transition">
              <MdSearch className="text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search assignments..."
                className="bg-transparent text-sm text-gray-700 placeholder-gray-300
                  focus:outline-none w-44"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <span className="inline-flex items-center gap-2 text-xs font-bold
              bg-violet-50 text-violet-600 border border-violet-200 rounded-full px-4 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
              {filteredList.length} Assignments
            </span>
          </div>
        </div>
      </header>

      <div className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="px-8 py-8 flex flex-col gap-6">

          {/* PAGE TITLE */}
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Assignments</h2>
            <p className="text-sm text-gray-500 mt-1">Academic Year 2023–24</p>
          </div>

          {/* ── FILTER CARD ── */}
          {!showAll && (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-violet-500 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
                  <MdFilterList className="text-violet-600" size={16} />
                </span>
                <h2 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                  Filter Assignments
                </h2>
              </div>
              <div className="p-6 flex flex-col sm:flex-row sm:items-center gap-4 flex-wrap">
                {/* Subject filter */}
                <div className="flex flex-col gap-1.5 min-w-[200px]">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Subject
                  </label>
                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                    className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700
                      bg-white focus:outline-none focus:ring-2 focus:ring-violet-400
                      focus:border-transparent transition"
                  >
                    <option value="all">All Subjects</option>
                    {subjects.map((s) => (
                      <option key={s.subjectId} value={String(s.subjectId)}>
                        {s.subjectName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status toggle */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Status
                  </label>
                  <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200 gap-1">
                    {["all", "active", "overdue"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setStatusFilter(s)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all uppercase
                          ${statusFilter === s
                            ? "bg-white text-violet-600 shadow-sm"
                            : "text-gray-400 hover:text-gray-600"}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── MAIN GRID or ALL VIEW ── */}
          {showAll ? (
            <AllAssignmentsView
              list={list}
              onBack={() => setShowAll(false)}
              onView={setViewAssignment}
              onDelete={handleDelete}
              badgeStyle={badgeStyle}
              badgeLabel={badgeLabel}
            />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

              {/* CREATE ASSIGNMENT */}
              <div className="bg-white rounded-2xl border border-gray-200 border-t-4
                border-t-violet-500 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
                    <MdAdd className="text-violet-600" size={16} />
                  </span>
                  <h2 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                    Create Assignment
                  </h2>
                </div>
                <div className="p-6 flex flex-col gap-5">

                  {/* Subject */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Target Subject *
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm
                        text-gray-700 bg-white focus:outline-none focus:ring-2
                        focus:ring-violet-400 focus:border-transparent transition"
                    >
                      <option value="">Choose subject…</option>
                      {subjects.map((s) => (
                        <option key={s.subjectId} value={s.subjectId}>{s.subjectName}</option>
                      ))}
                    </select>
                  </div>

                  {/* Title */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Assignment Title *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Mid-term Research Paper"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm
                        text-gray-700 placeholder-gray-300 focus:outline-none focus:ring-2
                        focus:ring-violet-400 focus:border-transparent transition"
                    />
                  </div>

                  {/* Description */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Instructions
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Add specific notes for students..."
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm
                        text-gray-700 placeholder-gray-300 resize-none focus:outline-none
                        focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
                    />
                  </div>

                  {/* Due date */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Submission Deadline *
                    </label>
                    <div className="relative">
                      <MdCalendarToday
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                        size={15}
                      />
                      <input
                        type="date"
                        value={due}
                        onChange={(e) => setDue(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm
                          text-gray-700 focus:outline-none focus:ring-2 focus:ring-violet-400
                          focus:border-transparent transition"
                      />
                    </div>
                  </div>

                  {/* File upload */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Upload File *
                    </label>
                    <label className="border-2 border-dashed border-gray-200 rounded-xl p-6
                      flex flex-col items-center cursor-pointer text-gray-400
                      hover:bg-gray-50 hover:border-violet-300 transition group">
                      <span className="w-10 h-10 rounded-xl bg-violet-100 flex items-center
                        justify-center mb-3 group-hover:bg-violet-200 transition">
                        <MdUploadFile className="text-violet-600" size={20} />
                      </span>
                      <p className="text-sm font-semibold text-gray-600">
                        {file ? file.name : "Click to upload or drag and drop"}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">PDF, DOC (MAX. 10MB)</p>
                      <input
                        type="file"
                        hidden
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setFile(e.target.files[0])}
                      />
                    </label>
                  </div>

                  <button
                    onClick={submit}
                    disabled={uploading}
                    className="w-full bg-violet-600 text-white py-3 rounded-xl font-semibold
                      text-sm shadow-sm hover:bg-violet-700 active:scale-95
                      transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed
                      disabled:active:scale-100"
                  >
                    {uploading ? "Uploading…" : "Upload Assignment →"}
                  </button>
                </div>
              </div>

              {/* RECENT ASSIGNMENTS */}
              <div className="bg-white rounded-2xl border border-gray-200 border-t-4
                border-t-indigo-500 shadow-sm overflow-hidden flex flex-col">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    <h2 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                      Recent Assignments
                    </h2>
                  </div>
                  <span className="text-[10px] font-bold border px-2.5 py-1 rounded-full
                    bg-violet-50 text-violet-600 border-violet-200">
                    {recentList.length} of {filteredList.length}
                  </span>
                </div>

                {/* Table header */}
                <div className="grid grid-cols-12 px-6 py-3 text-[10px] font-bold text-gray-400
                  uppercase tracking-widest border-b border-gray-100 bg-gray-50">
                  <div className="col-span-4">Title</div>
                  <div className="col-span-3">Subject</div>
                  <div className="col-span-3">Deadline</div>
                  <div className="col-span-2 text-right">Actions</div>
                </div>

                {/* Rows */}
                <div className="flex-1 overflow-y-auto">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                      <span className="w-7 h-7 rounded-full border-4 border-violet-200
                        border-t-violet-500 animate-spin" />
                      <p className="text-sm text-gray-400 font-medium">Loading assignments…</p>
                    </div>
                  ) : recentList.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                      <div className="w-14 h-14 rounded-2xl bg-violet-50 border border-violet-100
                        flex items-center justify-center mb-4">
                        <MdFilterList className="text-violet-300" size={26} />
                      </div>
                      <p className="font-bold text-gray-600 text-sm">No assignments found</p>
                      <p className="text-gray-400 text-xs mt-1">Try adjusting your filters.</p>
                    </div>
                  ) : (
                    recentList.map((a, i) => (
                      <div
                        key={a.assignmentId ?? i}
                        className={`grid grid-cols-12 items-center px-6 py-4
                          hover:bg-gray-50 transition-colors duration-150
                          ${i !== recentList.length - 1 ? "border-b border-gray-100" : ""}`}
                      >
                        <div className="col-span-4 pr-2">
                          <p className="font-semibold text-gray-900 text-sm truncate">
                            {a.assignmentTitle || a.title}
                          </p>
                          <p className="text-xs text-gray-400 truncate mt-0.5">
                            {a.description || "No description"}
                          </p>
                        </div>
                        <div className="col-span-3">
                          <p className="text-sm text-gray-700 font-medium">{a.subjectName || "—"}</p>
                          {a.className && (
                            <p className="text-[10px] text-violet-500 font-bold uppercase mt-0.5">
                              {a.className}
                            </p>
                          )}
                        </div>
                        <div className="col-span-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border
                            ${badgeStyle(a.dueDate)}`}>
                            {a.dueDate
                              ? new Date(a.dueDate).toLocaleDateString("en-US", {
                                  month: "short", day: "numeric", year: "numeric",
                                })
                              : "No date"}
                          </span>
                          <p className={`text-[10px] font-bold mt-1
                            ${badgeStyle(a.dueDate).includes("rose") ? "text-rose-400" : "text-emerald-500"}`}>
                            {badgeLabel(a.dueDate)}
                          </p>
                        </div>
                        <div className="col-span-2 flex justify-end gap-1.5">
                          <button
                            onClick={() => setViewAssignment(a)}
                            className="w-7 h-7 rounded-lg bg-violet-100 flex items-center
                              justify-center hover:bg-violet-200 active:scale-95 transition-all"
                          >
                            <MdVisibility className="text-violet-600" size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(a.assignmentId)}
                            className="w-7 h-7 rounded-lg bg-rose-50 flex items-center
                              justify-center hover:bg-rose-100 active:scale-95 transition-all"
                          >
                            <MdDeleteOutline className="text-rose-500" size={15} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
                  <button
                    onClick={() => setShowAll(true)}
                    className="w-full text-center text-sm font-semibold text-violet-600
                      hover:text-violet-700 transition"
                  >
                    View All Assignments ({filteredList.length}) →
                  </button>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}