import React, { useMemo, useState, useEffect } from "react";
import { Search, Pencil, Eye, EyeOff } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";
import * as API from "../api/adminApi";

const PAGE_SIZE = 10;

export default function FacultyManagement() {
  const { open } = useSidebar();

  const [faculty, setFaculty] = useState([]);
  const [search] = useState(""); // Kept search but removed setSearch if you aren't using an input for it yet
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showAdd, setShowAdd] = useState(false);
  const [editFaculty, setEditFaculty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [createdCredentials, setCreatedCredentials] = useState(null);

  const [currentPage, setCurrentPage] = useState(0);
  const toggleStatus = async (faculty) => {
    try {
      const res = await api.put(`admin/faculty/${faculty.facultyId}/toggle-status`);
      if (res.data.status === "SUCCESS") {
        fetchFaculty();
      } else {
        alert(res.data.message || "Failed to toggle status");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to toggle status");
    }
  };
  // --- FETCH LOGIC ---
  const fetchFaculty = async () => {
    try {
      setLoading(true);
      const res = await api.get("admin/faculties");
      setFaculty(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch faculty", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  // --- CLIENT-SIDE FILTERING & PAGINATION ---
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return faculty.filter((f) => {
      const matchSearch = String(f.facultyId).includes(q) ||
        f.facultyName?.toLowerCase().includes(q) ||
        f.user?.username?.toLowerCase().includes(q);
      const matchDept = deptFilter === "All" || f.department === deptFilter;
      const matchStatus = statusFilter === "All" ||
        (statusFilter === "Active" && f.user?.active !== false) ||
        (statusFilter === "Inactive" && f.user?.active === false);
      return matchSearch && matchDept && matchStatus;
    });
  }, [search, faculty, deptFilter, statusFilter]);

  const totalElements = filtered.length;
  const totalPages = Math.ceil(totalElements / PAGE_SIZE);

  const paginatedData = useMemo(() => {
    const start = currentPage * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  useEffect(() => { setCurrentPage(0); }, [search, deptFilter, statusFilter]);

  const deptOptions = ["All", ...new Set(faculty.map((f) => f.department).filter(Boolean))];

  // --- ACTIONS ---
  const addFaculty = async (dto) => {
    try {
      const res = await api.post("admin/create-faculty", dto);
      if (res.data.status === "SUCCESS") {
        setCreatedCredentials(res.data.data);
        setShowAdd(false);
        fetchFaculty();
      } else { alert(res.data.message || "Failed to create faculty"); }
    } catch (err) { alert(err.response?.data?.message || "Failed to create faculty"); }
  };

  const updateFaculty = async (dto) => {
    try {
      const res = await api.put(`admin/faculty/${dto.facultyId}`, dto);
      if (res.data.status === "SUCCESS") {
        setEditFaculty(null);
        fetchFaculty();
      } else { alert(res.data.message || "Failed to update faculty"); }
    } catch (err) { alert(err.response?.data?.message || "Failed to update faculty"); }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 overflow-x-hidden">
      <header className={`fixed top-0 z-30 bg-white border-b transition-all duration-300 ${open ? "left-64" : "left-20"} right-0`}>
        <div className="h-16 px-8 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold italic text-violet-600">Faculty Hub</h1>
            <p className="text-[11px] text-gray-400 font-medium">MANAGE ACADEMIC STAFF</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchFaculty}
              disabled={loading}
              className="p-2.5 text-gray-500 hover:text-violet-600 hover:bg-violet-50 rounded-xl border border-gray-200 transition-all disabled:opacity-50"
              title="Refresh List"
            >
              <svg className={`${loading ? 'animate-spin' : ''}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 2v6h-6M3 12a9 9 0 0115-6.7L21 8M3 22v-6h6M21 12a9 9 0 01-15 6.7L3 16" />
              </svg>
            </button>

            <button onClick={() => setShowAdd(true)} className="bg-violet-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-violet-700 text-sm shadow-md shadow-violet-200">
              + Add Faculty
            </button>
          </div>
        </div>
      </header>

      <main className="pt-8 px-8 pb-6">
        {/* FILTER BAR */}
        <div className="flex flex-wrap gap-3 mb-5 items-center">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-medium">Dept:</span>
            <div className="flex gap-1 flex-wrap">
              {deptOptions.map((d) => (
                <button key={d} onClick={() => setDeptFilter(d)} className={`px-3 py-1 rounded-full text-xs font-medium border transition ${deptFilter === d ? "bg-violet-600 text-white border-violet-600" : "bg-white text-gray-600 border-gray-200 hover:border-violet-400"}`}>{d}</button>
              ))}
            </div>
          </div>
          <div className="w-px h-5 bg-gray-200" />
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-medium">Status:</span>
            <div className="flex gap-1">
              {["All", "Active", "Inactive"].map((s) => (
                <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1 rounded-full text-xs font-medium border transition ${statusFilter === s ? "bg-violet-600 text-white border-violet-600" : "bg-white text-gray-600 border-gray-200 hover:border-violet-400"}`}>{s}</button>
              ))}
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-4 text-left">ID</th>
                <th className="px-4 py-4 text-left">Faculty Name</th>
                <th className="px-4 py-4 text-left">Email</th>
                <th className="px-4 py-4 text-left">Assigned Classes</th>
                <th className="px-4 py-4 text-left">Status</th>
                <th className="px-4 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((f) => (
                <tr key={f.facultyId} className="border-t hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4 font-medium">#{f.facultyId}</td>
                  <td className="px-4 py-4">{f.facultyName}</td>
                  <td className="px-4 py-4 text-gray-500">{f.user?.email}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {f.assignedClasses?.map(c => (
                        <span key={c.classId} className="px-2 py-0.5 bg-gray-100 rounded text-[10px]">
                          S{c.semester}-{c.section}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${f.user?.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {f.user?.active ? "ACTIVE" : "INACTIVE"}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => setEditFaculty(f)}
                        className="text-gray-500 hover:text-violet-600"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => toggleStatus(f)}
                        className={`relative w-11 h-6 rounded-full transition-colors ${f.user?.active ? "bg-green-500" : "bg-gray-300"
                          }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 bg-white rounded-full shadow transition-all ${f.user?.active ? "left-5" : "left-1"
                            }`}
                        />
                      </button>
                    </div>
                  </td>
                  {/* <td className="px-4 py-4 text-right">
                    <button onClick={() => setEditFaculty(f)} className="text-violet-600 hover:underline font-medium">Edit</button>
                  </td> */}
                </tr>
              ))}
            </tbody>
          </table>

          {/* PAGINATION BAR */}
          <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
            <p className="text-sm text-gray-500">
              {totalElements === 0 ? "No faculty found" : (
                <>
                  Showing <span className="font-medium">{currentPage * PAGE_SIZE + 1}</span>–
                  <span className="font-medium">{Math.min((currentPage + 1) * PAGE_SIZE, totalElements)}</span> of <span className="font-medium">{totalElements}</span>
                </>
              )}
            </p>
            <div className="flex gap-1">
              <button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 0} className="px-3 py-1 border rounded bg-white disabled:opacity-50">Prev</button>
              <button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage >= totalPages - 1} className="px-3 py-1 border rounded bg-white disabled:opacity-50">Next</button>
            </div>
          </div>
        </div>
      </main>

      {createdCredentials && <CredentialsModal data={createdCredentials} onClose={() => setCreatedCredentials(null)} />}
      {showAdd && <FacultyModal title="Add New Faculty" onClose={() => setShowAdd(false)} onSave={addFaculty} />}
      {editFaculty && <FacultyModal title="Edit Faculty" data={editFaculty} isEdit onClose={() => setEditFaculty(null)} onSave={updateFaculty} />}
    </div>
  );
}

// ... CredentialsModal and FacultyModal remain the same as your provided code

/* ── CREDENTIALS MODAL ── */
function CredentialsModal({ data, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[480px] rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-green-600 text-2xl">✓</span>
          </div>
          <h2 className="text-lg font-bold">Faculty Created Successfully</h2>
          <p className="text-sm text-gray-500 mt-1">Credentials sent to faculty email. Save a copy below.</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
          {Object.entries(data).map(([key, value]) => (
            <div key={key} className="flex justify-between gap-4">
              <span className="text-gray-500 capitalize">{key}:</span>
              <span className="font-semibold text-gray-800 text-right">
                {Array.isArray(value) ? value.join(", ") || "None" : String(value)}
              </span>
            </div>
          ))}
        </div>
        <button onClick={onClose} className="mt-6 w-full py-2.5 bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-700">
          Done
        </button>
      </div>
    </div>
  );
}

/* ── FACULTY MODAL ── */
/* ── UPDATED FACULTY MODAL ── */




function FacultyModal({ title, data, onClose, onSave, isEdit }) {
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false); // ✅ loading state

  const [form, setForm] = useState({
    facultyId: data?.facultyId || null,
    facultyName: data?.facultyName || "",
    departmentId: data?.department?.departmentId ? String(data.department.departmentId) : "",
    courseId: data?.course?.courseId ? String(data.course.courseId) : "",
    email: data?.user?.email || "",
    phone: data?.phone || "",
    classIds: data?.assignedClasses?.map((c) => String(c.classId)) || [],
  });

  useEffect(() => {
    if (isEdit && data) {
      setForm({
        facultyId: data.facultyId || null,
        facultyName: data.facultyName || "",
        departmentId: data.department?.departmentId ? String(data.department.departmentId) : "",
        courseId: data.course?.courseId ? String(data.course.courseId) : "",
        email: data.user?.email || "",
        phone: data.phone || "",
        classIds: data.assignedClasses?.map((c) => String(c.classId)) || [],
      });
    }
  }, [data, isEdit]);

  // Load Departments
  useEffect(() => {
    const loadDepts = async () => {
      try {
        const res = await API.getDepartments();
        setDepartments(res.data.data || []);
      } catch (err) { console.error("Dept load failed", err); }
    };
    loadDepts();
  }, []);

  // Load Courses
  useEffect(() => {
    if (form.departmentId) {
      const loadCourses = async () => {
        try {
          const res = await API.getCoursesByDepartment(form.departmentId);
          setCourses(res.data.data || []);
          if (isEdit && data?.course?.courseId) {
            setForm(prev => ({ ...prev, courseId: String(data.course.courseId) }));
          }
        } catch (err) { setCourses([]); }
      };
      loadCourses();
    }
  }, [form.departmentId, isEdit, data]);

  // Load Classes
  useEffect(() => {
    if (form.courseId) {
      const loadClasses = async () => {
        try {
          const res = await API.getClassesByCourse(form.courseId);
          setClasses(res.data.data || []);
          if (isEdit && data?.assignedClasses) {
            setForm(prev => ({ ...prev, classIds: data.assignedClasses.map(c => String(c.classId)) }));
          }
        } catch (err) { setClasses([]); }
      };
      loadClasses();
    }
  }, [form.courseId, isEdit, data]);

  const set = (key, val) => {
    setForm((p) => ({ ...p, [key]: val }));
    setErrors((p) => ({ ...p, [key]: "" }));
  };

  const toggleClass = (id) => {
    const stringId = String(id);
    setForm((p) => ({
      ...p,
      classIds: p.classIds.includes(stringId)
        ? p.classIds.filter((x) => x !== stringId)
        : [...p.classIds, stringId],
    }));
  };

  const validate = () => {
    const e = {};
    if (!form.facultyName.trim()) e.facultyName = "Required";
    if (!form.departmentId) e.departmentId = "Required";
    if (!form.email) e.email = "Required";
    if (!form.phone || !/^\d{10}$/.test(form.phone)) e.phone = "10 digits required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

const handleSubmit = async () => {
  if (!validate()) return;

  setLoading(true);
  try {
    // Find the actual department name from the departments list
    const selectedDept = departments.find(
      (d) => String(d.departmentId) === String(form.departmentId)
    );

    // Create the payload to match FacultyDTO.java
    const payload = {
      facultyId: form.facultyId,
      facultyName: form.facultyName,
      email: form.email,
      phone: form.phone,
      classIds: form.classIds.map(Number), // Ensure IDs are Numbers
      department: selectedDept ? selectedDept.departmentName : "" // Map ID to Name
    };

    onSave(payload); // Send the corrected payload
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-[740px] rounded-xl shadow-xl max-h-[92vh] flex flex-col">
        {/* HEADER */}
        <div className="p-6 border-b flex justify-between items-center">
          <div>
            <h2 className="font-bold text-lg">✨ {title}</h2>
            <p className="text-xs text-gray-500">{isEdit ? "Update existing faculty" : "Create new record"}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 text-xl" disabled={loading}>✕</button>
        </div>

        {/* BODY */}
        <div className="p-6 space-y-6 overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Faculty Name *" error={errors.facultyName}>
              <input value={form.facultyName} onChange={(e) => set("facultyName", e.target.value)} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-violet-200" />
            </Field>
            <Field label="Username">
              <input disabled value={isEdit ? (data?.user?.username || "—") : "Auto-generated"} className="w-full p-2.5 border rounded-lg bg-gray-50 text-gray-400" />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Email *" error={errors.email}>
              <input value={form.email} onChange={(e) => set("email", e.target.value)} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-violet-200" />
            </Field>
            <Field label="Phone *" error={errors.phone}>
              <input value={form.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))} className="w-full p-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-violet-200" />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Department *" error={errors.departmentId}>
              <select value={form.departmentId} onChange={(e) => set("departmentId", e.target.value)} className="w-full p-2.5 border rounded-lg">
                <option value="">Select Department</option>
                {departments.map(d => <option key={d.departmentId} value={String(d.departmentId)}>{d.departmentName}</option>)}
              </select>
            </Field>
            <Field label="Course *">
              <select value={form.courseId} disabled={!form.departmentId} onChange={(e) => set("courseId", e.target.value)} className="w-full p-2.5 border rounded-lg disabled:bg-gray-50">
                <option value="">Select Course</option>
                {courses.map(c => <option key={c.courseId} value={String(c.courseId)}>{c.courseName}</option>)}
              </select>
            </Field>
          </div>

          {/* CLASSES */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">Assign Classes ({form.classIds.length})</label>
            <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto border rounded-lg p-3 bg-gray-50">
              {classes.length > 0 ? classes.map((c) => (
                <label key={c.classId} className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer border bg-white transition-all ${form.classIds.includes(String(c.classId)) ? "border-violet-500 bg-violet-50 shadow-sm" : ""}`}>
                  <input type="checkbox" checked={form.classIds.includes(String(c.classId))} onChange={() => toggleClass(c.classId)} className="accent-violet-600 w-4 h-4" disabled={loading} />
                  <span className="text-xs">Sem {c.semester} - Sec {c.section}</span>
                </label>
              )) : <p className="text-xs text-gray-400 p-2 italic">Select a course to view classes</p>}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-6 border-t flex justify-end gap-3 bg-gray-50 rounded-b-xl">
          <button onClick={onClose} disabled={loading} className="px-6 py-2 border rounded-lg text-sm font-medium hover:bg-white transition-colors">Cancel</button>
          <button onClick={handleSubmit} disabled={loading} className="px-6 py-2 bg-violet-600 text-white rounded-lg font-bold text-sm hover:bg-violet-700 shadow-md flex items-center gap-2">
            {loading && (
              <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
              </svg>
            )}
            {loading ? "Processing..." : (isEdit ? "Update Faculty" : "Create Faculty")}
          </button>
        </div>
      </div>
    </div>
  );
}

// Sub-component for clean structure
function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">{label}</label>
      {children}
      {error && <span className="text-[10px] text-red-500 font-bold">{error}</span>}
    </div>
  );
}