import React, { useState, useEffect, useMemo } from "react";
import {
  MdAdd,
  MdFilterList,
  MdUploadFile,
  MdVisibility,
  MdSearch,
  MdCalendarToday,
  MdDeleteOutline,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";
import * as facultyApi from "../api/facultyApi";

export default function Assignments() {
  const { open } = useSidebar();

  // Data States
  const [subjects, setSubjects] = useState([]);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Form States
  const [subject, setSubject] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [due, setDue] = useState("");
  const [file, setFile] = useState(null);

  // Modern Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSubject, setFilterSubject] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all"); // all, active, overdue

  // Fetch Data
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
    if (!title || !due || !file || !subject) {
      return alert("Please fill all required fields (Subject, Title, Due Date, and File)");
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("assignmentTitle", title);
      formData.append("description", desc);
      formData.append("dueDate", due); // Sent as YYYY-MM-DD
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
      alert("Error 400: Check if file size is too large or data format is incorrect.");
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDesc("");
    setDue("");
    setFile(null);
    setSubject("");
  };

  // ══════════════════════════════════════════════════════════════════════
  // MODERN FILTER LOGIC (Client-side)
  // ══════════════════════════════════════════════════════════════════════
 const filteredList = useMemo(() => {
    return list.filter((item) => {
        // ✅ Use Optional Chaining (?.) and fallbacks (|| "")
        // MapStruct uses 'title' now, not 'assignmentTitle'
        const assignmentTitle = item?.title || item?.assignmentTitle || ""; 
        const matchesSearch = assignmentTitle.toLowerCase().includes(searchQuery.toLowerCase());
        
        // Handle potential null subjectId
        const subjectId = item?.subjectId?.toString() || "";
        const matchesSubject = filterSubject === "all" || subjectId === filterSubject;
        
        if (!item?.dueDate) return matchesSearch && matchesSubject;

        const d = new Date(item.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const isOverdue = d < today;
        const matchesStatus = statusFilter === "all" || 
                             (statusFilter === "active" && !isOverdue) || 
                             (statusFilter === "overdue" && isOverdue);

        return matchesSearch && matchesSubject && matchesStatus;
    });
}, [list, searchQuery, filterSubject, statusFilter]);

  const badge = (date) => {
    const d = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (d < today) return "bg-red-100 text-red-600 border border-red-200";
    return "bg-emerald-100 text-emerald-700 border border-emerald-200";
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] overflow-x-hidden font-sans">
      {/* ================= MODERN HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-20 bg-white/80 backdrop-blur-md border-b
        transition-all duration-300 z-30 flex items-center justify-between px-8
        ${open ? "left-64" : "left-20"}`}
      >
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Academic Assignments</h1>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-widest mt-1">
            Faculty Resource Management
          </p>
        </div>
        <div className="hidden lg:flex items-center bg-slate-100 rounded-2xl px-4 py-2 border border-slate-200">
           <MdSearch className="text-slate-400 text-xl" />
           <input 
             type="text" 
             placeholder="Search assignments..." 
             className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-48"
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
           />
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main className={`pt-28 px-8 pb-14 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="max-w-[1600px] mx-auto">
          
          {/* ===== DYNAMIC FILTER SECTION ===== */}
          <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-violet-100 rounded-2xl text-violet-600">
                  <MdFilterList size={24} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Advanced Filters</h2>
                  <p className="text-sm text-slate-500">Refine your view by subject or status</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <select
                  value={filterSubject}
                  onChange={(e) => setFilterSubject(e.target.value)}
                  className="bg-slate-50 border-slate-200 rounded-xl text-sm font-medium px-4 py-2.5 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 transition-all"
                >
                  <option value="all">All Subjects</option>
                  {subjects.map((s) => (
                    <option key={s.subjectId} value={s.subjectId}>{s.subjectName}</option>
                  ))}
                </select>

                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {['all', 'active', 'overdue'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all uppercase ${
                        statusFilter === status 
                        ? "bg-white text-violet-600 shadow-sm" 
                        : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            {/* ===== LEFT: CREATE FORM (4 Cols) ===== */}
            <div className="xl:col-span-4">
              <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm sticky top-28">
                <div className="flex items-center gap-2 mb-6">
                  <span className="w-1.5 h-6 bg-violet-600 rounded-full"></span>
                  <h3 className="text-xl font-bold text-slate-900">New Assignment</h3>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Target Subject</label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-slate-50 border-slate-200 rounded-2xl p-3.5 text-sm focus:ring-4 focus:ring-violet-50"
                    >
                      <option value="">Choose subject...</option>
                      {subjects.map((s) => (
                        <option key={s.subjectId} value={s.subjectId}>{s.subjectName}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Assignment Title</label>
                    <input
                      className="w-full bg-slate-50 border-slate-200 rounded-2xl p-3.5 text-sm"
                      placeholder="e.g., Final Lab Report"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Instructions</label>
                    <textarea
                      className="w-full bg-slate-50 border-slate-200 rounded-2xl p-3.5 text-sm"
                      rows={3}
                      placeholder="Add specific notes for students..."
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Submission Deadline</label>
                      <div className="relative">
                        <MdCalendarToday className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="date"
                          className="w-full bg-slate-50 border-slate-200 rounded-2xl p-3.5 pl-11 text-sm"
                          value={due}
                          onChange={(e) => setDue(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Resource File</label>
                    <label className="group border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center block cursor-pointer hover:border-violet-400 hover:bg-violet-50/30 transition-all">
                      <MdUploadFile className="mx-auto text-3xl mb-2 text-slate-400 group-hover:text-violet-500" />
                      <span className="text-sm font-medium text-slate-600">
                        {file ? file.name : "Select PDF or Document"}
                      </span>
                      <input type="file" hidden onChange={(e) => setFile(e.target.files[0])} accept=".pdf,.doc,.docx" />
                    </label>
                  </div>

                  <button
                    onClick={submit}
                    disabled={uploading}
                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-violet-600 shadow-xl shadow-slate-200 transition-all disabled:opacity-50"
                  >
                    {uploading ? "Processing..." : "Publish Assignment"}
                  </button>
                </div>
              </div>
            </div>

            {/* ===== RIGHT: LIST (8 Cols) ===== */}
            <div className="xl:col-span-8">
              <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-900">Assignment Inventory</h3>
                  <span className="bg-violet-50 text-violet-700 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider">
                    {filteredList.length} Results
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50/50">
                      <tr>
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Details</th>
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Subject/Class</th>
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Deadline</th> 
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {loading ? (
                        <tr><td colSpan="4" className="py-20 text-center text-slate-400 animate-pulse font-medium">Synchronizing data...</td></tr>
                      ) : filteredList.length === 0 ? (
                        <tr><td colSpan="4" className="py-20 text-center text-slate-400">No assignments match your criteria</td></tr>
                      ) : (
                        filteredList.map((a) => (
                          <tr key={a.assignmentId} className="group hover:bg-slate-50/80 transition-all">
                            <td className="px-8 py-5">
                              <div className="font-bold text-slate-800">{a.assignmentTitle}</div>
                              <div className="text-xs text-slate-400 truncate max-w-[150px]">{a.description || 'No description'}</div>
                            </td>
                            <td className="px-8 py-5">
                              <div className="text-sm font-semibold text-slate-700">{a.subjectName}</div>
                              <div className="text-[10px] text-violet-500 font-bold uppercase">{a.className}</div>
                            </td>
                            <td className="px-8 py-5">
                              <span className={`px-3 py-1 rounded-lg text-[11px] font-black uppercase ${badge(a.dueDate)}`}>
                                {new Date(a.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            </td>
                            <td className="px-8 py-5">
                              <div className="flex justify-center gap-2">
                                <button className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-violet-600 hover:border-violet-200 shadow-sm transition-all">
                                  <MdVisibility size={18} />
                                </button>
                                <button className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-red-600 hover:border-red-200 shadow-sm transition-all">
                                  <MdDeleteOutline size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}