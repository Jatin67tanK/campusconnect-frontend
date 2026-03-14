// import React, { useMemo, useState, useEffect } from "react";
// import { Search, Pencil } from "lucide-react";
// import { useSidebar } from "../Context/SidebarContext";

// /* ================= STORAGE ================= */
// const STORAGE_KEY = "student-management-data";

// /* ================= DROPDOWN DATA ================= */
// const COURSES = [
//   { id: "CSE101", name: "Computer Science", department: "Engineering" },
//   { id: "IT201", name: "Information Technology", department: "Engineering" },
//   { id: "BBA301", name: "Business Administration", department: "Management" },
// ];

// const SEMESTERS = ["Semester 1", "Semester 2", "Semester 3", "Semester 4"];
// const SECTIONS = ["A", "B", "C"];
// const YEARS = ["2022", "2023", "2024", "2025"];

// /* ================= SAMPLE DATA ================= */
// const initialStudents = [
//   {
//     id: "CS-2023-045",
//     fullname: "Michael Chen",
//     email: "michael.c@campus.edu",
//     phone: "9876543210",
//     address: "Surat, Gujarat",
//     courseId: "CSE101",
//     courseName: "Computer Science",
//     department: "Engineering",
//     semester: "Semester 4",
//     section: "A",
//     year: "2023",
//     username: "michael.chen",
//     password: "",
//     status: true,
//   },
// ];

// export default function StudentManagement() {
//   const { open } = useSidebar();

//   const [students, setStudents] = useState(() => {
//     const saved = localStorage.getItem(STORAGE_KEY);
//     return saved ? JSON.parse(saved) : initialStudents;
//   });

//   const [search, setSearch] = useState("");
//   const [showAdd, setShowAdd] = useState(false);
//   const [editStudent, setEditStudent] = useState(null);

//   useEffect(() => {
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
//   }, [students]);

//   const filtered = useMemo(() => {
//     const q = search.toLowerCase();
//     return students.filter(
//       (s) =>
//         s.id.toLowerCase().includes(q) ||
//         s.fullname.toLowerCase().includes(q)
//     );
//   }, [search, students]);

//   const addStudent = (data) => {
//     setStudents((prev) => [data, ...prev]);
//     setShowAdd(false);
//   };

//   const updateStudent = (data) => {
//     setStudents((prev) =>
//       prev.map((s) => (s.id === data.id ? data : s))
//     );
//     setEditStudent(null);
//   };

//   const toggleStatus = (id) => {
//     setStudents((prev) =>
//       prev.map((s) =>
//         s.id === id ? { ...s, status: !s.status } : s
//       )
//     );
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 overflow-x-hidden">

//       {/* ================= HEADER (UNCHANGED) ================= */}
//       <header
//         className={`fixed top-0 z-30 bg-white border-b transition-all duration-300
//         ${open ? "left-64" : "left-20"} right-0`}
//       >
//         <div className="h-16 px-8 flex justify-between items-center">
//           <div>
//             <h1 className="text-xl font-bold">Student Management</h1>
//             <p className="text-sm text-gray-500">
//               Manage student login credentials and academic details
//             </p>
//           </div>

//           <div className="flex items-center gap-4">
//             <div className="relative w-72 hidden md:block">
//               <Search
//                 size={16}
//                 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//               />
//               <input
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//                 placeholder="Search by Roll No or Name..."
//                 className="w-full h-10 pl-10 pr-4 rounded-xl border text-sm"
//               />
//             </div>

//             <button
//               onClick={() => setShowAdd(true)}
//               className="bg-blue-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-blue-700"
//             >
//               + Add New Student
//             </button>
//           </div>
//         </div>
//       </header>

//       {/* ================= TABLE ================= */}
//       <main className="pt-10 px-8 pb-8">
//         <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
//           <table className="w-full text-sm">
//             <thead className="bg-gray-100 text-gray-600">
//               <tr>
//                 <th className="p-4 text-left">ROLL NO</th>
//                 <th className="p-4 text-left">FULL NAME</th>
//                 <th className="p-4 text-left">EMAIL</th>
//                 <th className="p-4 text-left">PHONE</th>
//                 <th className="p-4 text-left">COURSE</th>
//                 <th className="p-4 text-left">DEPT</th>
//                 <th className="p-4 text-left">SEM</th>
//                 <th className="p-4 text-left">SECTION</th>
//                 <th className="p-4 text-left">YEAR</th>
//                 <th className="p-4 text-center">STATUS</th>
//                 <th className="p-4 text-center">ACTIONS</th>
//               </tr>
//             </thead>

//             <tbody>
//               {filtered.map((s) => (
//                 <tr key={s.id} className="border-t hover:bg-gray-50">
//                   <td className="p-4 font-medium">{s.id}</td>
//                   <td className="p-4">{s.fullname}</td>
//                   <td className="p-4">{s.email}</td>
//                   <td className="p-4">{s.phone}</td>
//                   <td className="p-4">{s.courseName}</td>
//                   <td className="p-4">{s.department}</td>
//                   <td className="p-4">{s.semester}</td>
//                   <td className="p-4">{s.section}</td>
//                   <td className="p-4">{s.year}</td>

//                   <td className="p-4 text-center">
//                     <span
//                       className={`px-3 py-1 rounded-full text-xs font-semibold ${
//                         s.status
//                           ? "bg-green-100 text-green-700"
//                           : "bg-gray-200 text-gray-600"
//                       }`}
//                     >
//                       {s.status ? "Active" : "Inactive"}
//                     </span>
//                   </td>

//                   <td className="p-4 text-center">
//                     <div className="flex justify-center gap-4">
//                       <button onClick={() => setEditStudent(s)}>
//                         <Pencil size={16} />
//                       </button>

//                       <button
//                         onClick={() => toggleStatus(s.id)}
//                         className={`relative w-11 h-6 rounded-full ${
//                           s.status ? "bg-green-500" : "bg-gray-300"
//                         }`}
//                       >
//                         <span
//                           className={`absolute top-0.5 h-5 w-5 bg-white rounded-full transition ${
//                             s.status ? "left-5" : "left-1"
//                           }`}
//                         />
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </main>

//       {showAdd && (
//         <StudentModal
//           title="Add New Student"
//           students={students}
//           onClose={() => setShowAdd(false)}
//           onSave={addStudent}
//         />
//       )}

//       {editStudent && (
//         <StudentModal
//           title="Edit Student"
//           data={editStudent}
//           students={students}
//           isEdit
//           onClose={() => setEditStudent(null)}
//           onSave={updateStudent}
//         />
//       )}
//     </div>
//   );
// }

// /* ================= MODAL ================= */
// function StudentModal({ title, data, students, onClose, onSave, isEdit }) {
//   const [form, setForm] = useState(
//     data || {
//       id: "",
//       fullname: "",
//       email: "",
//       phone: "",
//       address: "",
//       courseId: "",
//       courseName: "",
//       department: "",
//       semester: "",
//       section: "",
//       year: "",
//       username: "",
//       password: "",
//       confirmPassword: "",
//       status: true,
//     }
//   );

//   const [errors, setErrors] = useState({});

//   const validate = () => {
//     const e = {};

//     if (!form.id) e.id = "Roll number required";
//     else if (!isEdit && students.some((s) => s.id === form.id))
//       e.id = "Roll number already exists";

//     if (!form.fullname) e.fullname = "Full name required";
//     if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
//     if (!/^\d{10}$/.test(form.phone)) e.phone = "10 digit phone required";
//     if (!form.courseId) e.courseId = "Course required";
//     if (!form.department) e.department = "Department required";
//     if (!form.semester) e.semester = "Semester required";
//     if (!form.section) e.section = "Section required";
//     if (!form.year) e.year = "Year required";
//     if (!form.username) e.username = "Username required";

//     if (!isEdit) {
//       if (!form.password) e.password = "Password required";
//       if (form.password !== form.confirmPassword)
//         e.confirmPassword = "Passwords do not match";
//     }

//     setErrors(e);
//     return Object.keys(e).length === 0;
//   };

//   const submit = () => {
//     if (!validate()) return;
//     onSave(form);
//   };

//   return (
//     <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
//       <div className="bg-white w-[900px] rounded-xl shadow-lg">
//         <div className="p-6 border-b flex justify-between">
//           <div>
//             <h2 className="font-bold text-lg">{title}</h2>
//             <p className="text-sm text-gray-500">
//               Enter the student’s personal details and create their account.
//             </p>
//           </div>
//           <button onClick={onClose}>✕</button>
//         </div>

//         {/* Student Details */}
//         <div className="p-6 grid grid-cols-3 gap-4 text-sm">
//           <Input label="Roll Number" disabled={isEdit} value={form.id} onChange={(v) => setForm({ ...form, id: v })} error={errors.id} />
//           <Input label="Full Name" value={form.fullname} onChange={(v) => setForm({ ...form, fullname: v })} error={errors.fullname} />
//           <Input label="Email Address" value={form.email} onChange={(v) => setForm({ ...form, email: v })} error={errors.email} />
//           <Input label="Phone Number" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} error={errors.phone} />
//           <Input label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
//           <Select label="Course" options={COURSES.map(c => c.name)} value={form.courseName} onChange={(v) => {
//             const c = COURSES.find(x => x.name === v);
//             setForm({ ...form, courseName: v, courseId: c.id, department: c.department });
//           }} error={errors.courseId} />
//           <Select label="Department" options={[...new Set(COURSES.map(c => c.department))]} value={form.department} onChange={(v) => setForm({ ...form, department: v })} error={errors.department} />
//           <Select label="Semester" options={SEMESTERS} value={form.semester} onChange={(v) => setForm({ ...form, semester: v })} error={errors.semester} />
//           <Select label="Class / Section" options={SECTIONS} value={form.section} onChange={(v) => setForm({ ...form, section: v })} error={errors.section} />
//           <Select label="Year" options={YEARS} value={form.year} onChange={(v) => setForm({ ...form, year: v })} error={errors.year} />
//         </div>

//         {/* Login */}
//         <div className="px-6 pb-6 grid grid-cols-2 gap-4 text-sm border-t">
//           <Input label="Username" value={form.username} onChange={(v) => setForm({ ...form, username: v })} error={errors.username} />
//           {!isEdit && (
//             <>
//               <Input type="password" label="Password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} error={errors.password} />
//               <Input type="password" label="Confirm Password" value={form.confirmPassword} onChange={(v) => setForm({ ...form, confirmPassword: v })} error={errors.confirmPassword} />
//             </>
//           )}
//         </div>

//         <div className="p-6 border-t flex justify-end gap-3">
//           <button onClick={onClose} className="px-4 py-2 border rounded-lg">
//             Cancel
//           </button>
//           <button onClick={submit} className="px-6 py-2 bg-blue-600 text-white rounded-lg">
//             {isEdit ? "Update Student" : "Save Student"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ================= SMALL COMPONENTS ================= */
// function Input({ label, value, onChange, error, disabled, type = "text" }) {
//   return (
//     <div>
//       <label className="font-medium">{label} *</label>
//       <input
//         type={type}
//         disabled={disabled}
//         value={value}
//         onChange={(e) => onChange(e.target.value)}
//         className={`w-full mt-1 p-2 border rounded-lg ${error && "border-red-400"} ${disabled && "bg-gray-100"}`}
//       />
//       {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
//     </div>
//   );
// }

// function Select({ label, options, value, onChange, error }) {
//   return (
//     <div>
//       <label className="font-medium">{label} *</label>
//       <select
//         value={value}
//         onChange={(e) => onChange(e.target.value)}
//         className={`w-full mt-1 p-2 border rounded-lg ${error && "border-red-400"}`}
//       >
//         <option value="">Select {label}</option>
//         {options.map((o) => (
//           <option key={o} value={o}>{o}</option>
//         ))}
//       </select>
//       {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
//     </div>
//   );
// }
import React, { useMemo, useState, useEffect, useRef } from "react";
import { Search, Pencil, Filter, X, ChevronDown } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function StudentManagement() {
  const { open } = useSidebar();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [createdCredentials, setCreatedCredentials] = useState(null);

  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);

  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const PAGE_SIZE = 10;

  // ── FILTER STATE ────────────────────────────────────────────────────────────
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: "",        // "active" | "inactive" | ""
    courseId: "",
    semester: "",
    section: "",
    departmentId: "",
  });
  const [filterCourses, setFilterCourses] = useState([]);
  const [filterClasses, setFilterClasses] = useState([]);
  const [activeFilterCount, setActiveFilterCount] = useState(0);

  useEffect(() => {
    fetchStudents(currentPage);
    fetchDepartments();
  }, [currentPage]);

  // Count active filters
  useEffect(() => {
    const count = Object.values(filters).filter((v) => v !== "").length;
    setActiveFilterCount(count);
  }, [filters]);

  const fetchStudents = async (page = 0) => {
    try {
      setLoading(true);
      const res = await api.get(`admin/students/all?page=${page}&size=${PAGE_SIZE}`);
      const data = res.data.data;
      setStudents(data.students || []);
      setCurrentPage(data.currentPage);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch (err) {
      console.error("Failed to fetch students", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await api.get("admin/departments");
      setDepartments(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch departments", err);
    }
  };

  const fetchCoursesByDept = async (deptId) => {
    try {
      const res = await api.get(`admin/courses/by-department/${deptId}`);
      setCourses(res.data.data || []);
      setClasses([]);
    } catch (err) {
      console.error("Failed to fetch courses", err);
    }
  };

  const fetchClassesByCourse = async (courseId) => {
    try {
      const res = await api.get(`admin/classes/by-course/${courseId}`);
      setClasses(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch classes", err);
    }
  };

  // ── FILTER: courses for filter panel ────────────────────────────────────────
  const fetchFilterCoursesByDept = async (deptId) => {
    try {
      const res = await api.get(`admin/courses/by-department/${deptId}`);
      setFilterCourses(res.data.data || []);
      setFilterClasses([]);
    } catch (err) {
      console.error("Failed to fetch filter courses", err);
    }
  };

  const fetchFilterClassesByCourse = async (courseId) => {
    try {
      const res = await api.get(`admin/classes/by-course/${courseId}`);
      setFilterClasses(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch filter classes", err);
    }
  };

  const clearFilters = () => {
    setFilters({ status: "", courseId: "", semester: "", section: "", departmentId: "" });
    setFilterCourses([]);
    setFilterClasses([]);
  };

  // ── SEARCH + FILTER (client-side on current page) ──────────────────────────
  const filtered = useMemo(() => {
    let result = students;

    // Search across ALL fields
    if (search.trim()) {
      console.log("Applying search filter with query:", result, search);
      const q = search.toLowerCase();
      result = result.filter((s) =>
        String(s.studentId).toLowerCase().includes(q) ||
        String(s.rollNo).toLowerCase().includes(q) ||
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.phone || "").toLowerCase().includes(q) ||
        (s.classMaster?.course?.courseName || "").toLowerCase().includes(q) ||
        (s.classMaster?.course?.department?.departmentName || "").toLowerCase().includes(q) ||
        String(s.classMaster?.semester || "").toLowerCase().includes(q) ||
        (s.classMaster?.section || "").toLowerCase().includes(q) ||
        (s.fatherName || "").toLowerCase().includes(q) ||
        (s.motherName || "").toLowerCase().includes(q)
      );
    }

    // Status filter
    if (filters.status === "active") result = result.filter((s) => s.active);
    if (filters.status === "inactive") result = result.filter((s) => !s.active);

    // Department filter
    if (filters.departmentId)
      result = result.filter(
        (s) => String(s.classMaster?.course?.department?.departmentId) === String(filters.departmentId)
      );

    // Course filter
    if (filters.courseId)
      result = result.filter(
        (s) => String(s.classMaster?.course?.courseId) === String(filters.courseId)
      );

    // Semester filter
    if (filters.semester)
      result = result.filter(
        (s) => String(s.classMaster?.semester) === String(filters.semester)
      );

    // Section filter
    if (filters.section)
      result = result.filter(
        (s) => (s.classMaster?.section || "").toLowerCase() === filters.section.toLowerCase()
      );

    return result;
  }, [search, students, filters]);

  const addStudent = async (dto) => {
    try {
      const res = await api.post("admin/create-student", dto);
      if (res.data.status === "SUCCESS") {
        setCreatedCredentials(res.data.data);
        setShowAdd(false);
        fetchStudents(currentPage);
      } else {
        alert(res.data.message || "Failed to create student");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create student");
    }
  };

  const updateStudent = async (dto) => {
    try {
      const res = await api.put(`admin/student/${dto.studentId}`, dto);
      if (res.data.status === "SUCCESS") {
        setEditStudent(null);
        fetchStudents(currentPage);
        alert("Student updated successfully!");
      } else {
        alert(res.data.message || "Update failed");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Error updating student");
    }
  };

  const toggleStatus = async (student) => {
    try {
      await api.put(`admin/student/${student.studentId}/toggle-status`);
      fetchStudents(currentPage);
    } catch (err) {
      console.error("Failed to toggle status", err);
    }
  };

  // Unique semesters & sections from loaded students for filter dropdowns
  const semesterOptions = useMemo(() => {
    const set = new Set(students.map((s) => s.classMaster?.semester).filter(Boolean));
    return [...set].sort((a, b) => a - b);
  }, [students]);

  const sectionOptions = useMemo(() => {
    const set = new Set(students.map((s) => s.classMaster?.section).filter(Boolean));
    return [...set].sort();
  }, [students]);

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 z-30 bg-white border-b transition-all duration-300
        ${open ? "left-64" : "left-20"} right-0`}
      >
        <div className="h-16 px-8 flex justify-between items-center gap-4">
          <div className="shrink-0">
            <h1 className="text-xl font-bold">Student Management</h1>
            <p className="text-sm text-gray-500">Manage student login credentials and academic details</p>
          </div>

          <div className="flex items-center gap-3 flex-1 justify-end">
            {/* Search — searches ALL fields */}
            <div className="relative w-80 hidden md:block">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, phone, ID, course…"
                className="w-full h-10 pl-10 pr-9 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Filter toggle button */}
            <button
              onClick={() => setShowFilters((p) => !p)}
              className={`relative flex items-center gap-2 h-10 px-4 rounded-xl border text-sm font-medium transition
                ${showFilters || activeFilterCount > 0
                  ? "bg-blue-50 border-blue-300 text-blue-700"
                  : "bg-white text-gray-600 hover:bg-gray-50"}`}
            >
              <Filter size={15} />
              Filters
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setShowAdd(true)}
              className="bg-blue-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-blue-700 shrink-0"
            >
              + Add New Student
            </button>
          </div>
        </div>

        {/* ── FILTER BAR (expandable) ──────────────────────────────────────── */}
        {showFilters && (
          <div className="px-8 py-3 bg-blue-50 border-t border-blue-100 flex flex-wrap items-end gap-3">

            {/* Status */}
            <FilterSelect
              label="Status"
              value={filters.status}
              onChange={(v) => setFilters((f) => ({ ...f, status: v }))}
              options={[
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
            />

            {/* Department */}
            <FilterSelect
              label="Department"
              value={filters.departmentId}
              onChange={(v) => {
                setFilters((f) => ({ ...f, departmentId: v, courseId: "", semester: "", section: "" }));
                if (v) fetchFilterCoursesByDept(v);
                else { setFilterCourses([]); setFilterClasses([]); }
              }}
              options={departments.map((d) => ({ value: d.departmentId, label: d.departmentName }))}
            />

            {/* Course */}
            <FilterSelect
              label="Course"
              value={filters.courseId}
              disabled={!filters.departmentId}
              onChange={(v) => {
                setFilters((f) => ({ ...f, courseId: v, semester: "", section: "" }));
                if (v) fetchFilterClassesByCourse(v);
                else setFilterClasses([]);
              }}
              options={filterCourses.map((c) => ({ value: c.courseId, label: c.courseName }))}
            />

            {/* Semester */}
            <FilterSelect
              label="Semester"
              value={filters.semester}
              onChange={(v) => setFilters((f) => ({ ...f, semester: v }))}
              options={semesterOptions.map((s) => ({ value: s, label: `Semester ${s}` }))}
            />

            {/* Section */}
            <FilterSelect
              label="Section"
              value={filters.section}
              onChange={(v) => setFilters((f) => ({ ...f, section: v }))}
              options={sectionOptions.map((s) => ({ value: s, label: `Section ${s}` }))}
            />

            {/* Clear */}
            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm text-red-600 border border-red-200 bg-white hover:bg-red-50"
              >
                <X size={13} /> Clear All
              </button>
            )}

            {/* Result count */}
            <span className="ml-auto text-xs text-blue-600 font-medium self-center">
              {filtered.length} student{filtered.length !== 1 ? "s" : ""} match
            </span>
          </div>
        )}
      </header>

      {/* ================= TABLE ================= */}
      <main className={`px-8 pb-8 ${showFilters ? "pt-32" : "pt-8"}`}>
        <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4 text-left">STUDENT ID</th>
                <th className="p-4 text-left">ROLL NO</th>
                <th className="p-4 text-left">FULL NAME</th>
                <th className="p-4 text-left">EMAIL</th>
                <th className="p-4 text-left">PHONE</th>
                <th className="p-4 text-left">COURSE</th>
                <th className="p-4 text-left">SEM</th>
                <th className="p-4 text-left">SECTION</th>
                <th className="p-4 text-center">STATUS</th>
                <th className="p-4 text-center">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="text-center py-10 text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-10 text-gray-400">
                    {search || activeFilterCount > 0 ? "No students match your search / filters" : "No students found"}
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.studentId} className="border-t hover:bg-gray-50">
                    <td className="p-4 font-medium">{s.studentId}</td>
                    <td className="p-4">{s.rollNo}</td>
                    <td className="p-4">{s.firstName} {s.lastName}</td>
                    <td className="p-4">{s.email}</td>
                    <td className="p-4">{s.phone}</td>
                    <td className="p-4">{s.classMaster?.course?.courseName}</td>
                    <td className="p-4">{s.classMaster?.semester}</td>
                    <td className="p-4">{s.classMaster?.section}</td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        s.active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}>
                        {s.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex justify-center gap-4">
                        <button onClick={() => setEditStudent(s)} className="text-gray-500 hover:text-blue-600">
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => toggleStatus(s)}
                          className={`relative w-11 h-6 rounded-full transition-colors ${s.active ? "bg-green-500" : "bg-gray-300"}`}
                        >
                          <span className={`absolute top-0.5 h-5 w-5 bg-white rounded-full shadow transition-all ${s.active ? "left-5" : "left-1"}`} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* ── PAGINATION ────────────────────────────────────────────── */}
          <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
            <p className="text-sm text-gray-500">
              {totalElements === 0 ? "No students" : (
                <>
                  Showing{" "}
                  <span className="font-medium">{currentPage * PAGE_SIZE + 1}</span>–
                  <span className="font-medium">{Math.min((currentPage + 1) * PAGE_SIZE, totalElements)}</span>
                  {" "}of <span className="font-medium">{totalElements}</span> students
                  {(search || activeFilterCount > 0) && (
                    <span className="ml-2 text-blue-600">
                      ({filtered.length} on this page match filter)
                    </span>
                  )}
                </>
              )}
            </p>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => p - 1)}
                disabled={currentPage === 0}
                className="px-3 py-1.5 text-sm rounded-lg border bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ← Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i)
                .filter((p) => {
                  // Show window of 5 pages around current
                  return p === 0 || p === totalPages - 1 || Math.abs(p - currentPage) <= 2;
                })
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push("...");
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, idx) =>
                  p === "..." ? (
                    <span key={`ellipsis-${idx}`} className="px-2 text-gray-400">…</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setCurrentPage(p)}
                      className={`px-3 py-1.5 text-sm rounded-lg border ${
                        p === currentPage
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {p + 1}
                    </button>
                  )
                )}

              <button
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={currentPage === totalPages - 1 || totalPages === 0}
                className="px-3 py-1.5 text-sm rounded-lg border bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ================= MODALS ================= */}
      {createdCredentials && (
        <CredentialsModal data={createdCredentials} onClose={() => setCreatedCredentials(null)} />
      )}

      {showAdd && (
        <StudentModal
          title="Add New Student"
          departments={departments}
          courses={courses}
          classes={classes}
          onDeptChange={fetchCoursesByDept}
          onCourseChange={fetchClassesByCourse}
          onClose={() => setShowAdd(false)}
          onSave={addStudent}
        />
      )}

      {editStudent && (
        <StudentModal
          title="Edit Student"
          data={editStudent}
          departments={departments}
          courses={courses}
          classes={classes}
          onDeptChange={fetchCoursesByDept}
          onCourseChange={fetchClassesByCourse}
          isEdit
          onClose={() => setEditStudent(null)}
          onSave={updateStudent}
        />
      )}
    </div>
  );
}

/* ================= FILTER SELECT (header bar) ================= */
function FilterSelect({ label, value, onChange, options, disabled }) {
  return (
    <div className="flex flex-col gap-1 min-w-[140px]">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
      <div className="relative">
        <select
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full h-9 pl-3 pr-8 border rounded-lg text-sm appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-blue-200
            ${disabled ? "opacity-50 cursor-not-allowed bg-gray-100" : "cursor-pointer"}
            ${value ? "border-blue-400 text-blue-700 font-medium" : "border-gray-200 text-gray-600"}`}
        >
          <option value="">All {label}s</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
}

/* ================= CREDENTIALS MODAL ================= */
function CredentialsModal({ data, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[480px] rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-green-600 text-2xl">✓</span>
          </div>
          <h2 className="text-lg font-bold text-gray-900">Student Created Successfully</h2>
          <p className="text-sm text-gray-500 mt-1">Save these credentials — password won't be shown again</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
          {Object.entries(data).map(([key, value]) => (
            <div key={key} className="flex justify-between">
              <span className="text-gray-500 capitalize">{key}:</span>
              <span className="font-semibold text-gray-800">{String(value)}</span>
            </div>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-6 w-full py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700"
        >
          Done
        </button>
      </div>
    </div>
  );
}

/* ================= STUDENT MODAL ================= */
function StudentModal({ title, data, departments, courses, classes, onDeptChange, onCourseChange, onClose, onSave, isEdit }) {
  const [form, setForm] = useState({
    studentId: data?.studentId || null,
    firstName: data?.firstName || "",
    lastName: data?.lastName || "",
    fatherName: data?.fatherName || "",
    motherName: data?.motherName || "",
    email: data?.email || "",
    phone: data?.phone || "",
    classId: data?.classMaster?.classId || "",
    selectedDeptId: data?.classMaster?.course?.department?.departmentId || "",
    selectedCourseId: data?.classMaster?.course?.courseId || "",
  });

  useEffect(() => {
    if (isEdit && data?.classMaster) {
      const deptId = data.classMaster.course?.department?.departmentId;
      const courseId = data.classMaster.course?.courseId;
      if (deptId) onDeptChange(deptId);
      if (courseId) onCourseChange(courseId);
    }
  }, [isEdit, data]);

  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "First name required";
    if (!form.lastName.trim()) e.lastName = "Last name required";
    if (!form.fatherName.trim()) e.fatherName = "Father's name required";
    if (!form.motherName.trim()) e.motherName = "Mother's name required";
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (!/^\d{10}$/.test(form.phone)) e.phone = "10 digit phone required";
    if (!form.classId) e.classId = "Class is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    const { selectedDeptId, selectedCourseId, ...dto } = form;
    onSave({ ...dto, studentId: form.studentId, classId: Number(dto.classId) });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[900px] max-h-[90vh] overflow-y-auto rounded-xl shadow-lg">
        <div className="p-6 border-b flex justify-between sticky top-0 bg-white z-10">
          <div>
            <h2 className="font-bold text-lg">{title}</h2>
            <p className="text-sm text-gray-500">Enter the student's personal details and create their account.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <div className="p-6 grid grid-cols-3 gap-4 text-sm">
          <Input label="First Name" value={form.firstName} onChange={(v) => setForm({ ...form, firstName: v })} error={errors.firstName} />
          <Input label="Last Name" value={form.lastName} onChange={(v) => setForm({ ...form, lastName: v })} error={errors.lastName} />
          <Input label="Email Address" value={form.email} onChange={(v) => setForm({ ...form, email: v })} error={errors.email} />
          <Input label="Phone Number" value={form.phone} numeric maxLength={10} onChange={(v) => setForm({ ...form, phone: v })} error={errors.phone} />
          <Input label="Father's Name" value={form.fatherName} onChange={(v) => setForm({ ...form, fatherName: v })} error={errors.fatherName} />
          <Input label="Mother's Name" value={form.motherName} onChange={(v) => setForm({ ...form, motherName: v })} error={errors.motherName} />

          <Select
            label="Department"
            value={form.selectedDeptId}
            onChange={(v) => {
              setForm({ ...form, selectedDeptId: v, selectedCourseId: "", classId: "" });
              onDeptChange(v);
            }}
            options={departments.map((d) => ({ value: d.departmentId, label: d.departmentName }))}
          />
          <Select
            label="Course"
            value={form.selectedCourseId}
            disabled={!form.selectedDeptId}
            onChange={(v) => {
              setForm({ ...form, selectedCourseId: v, classId: "" });
              onCourseChange(v);
            }}
            options={courses.map((c) => ({ value: c.courseId, label: c.courseName }))}
          />
          <Select
            label="Class (Sem + Section)"
            value={form.classId}
            disabled={!form.selectedCourseId}
            onChange={(v) => setForm({ ...form, classId: v })}
            options={classes.map((c) => ({ value: c.classId, label: `Sem ${c.semester} — Section ${c.section}` }))}
            error={errors.classId}
          />
        </div>

        <div className="mx-6 mb-4 p-3 bg-blue-50 rounded-xl text-xs text-blue-700">
          ℹ️ Username and password are auto-generated by the system and shown once after saving.
        </div>

        <div className="p-6 border-t flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 border rounded-lg text-sm">Cancel</button>
          <button onClick={submit} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 text-sm">
            {isEdit ? "Update Student" : "Save Student"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= SMALL COMPONENTS ================= */
function Input({ label, value, onChange, error, disabled, type = "text", numeric, maxLength }) {
  const handleChange = (e) => {
    let val = e.target.value;
    if (numeric) {
      val = val.replace(/\D/g, "");
      if (maxLength) val = val.slice(0, maxLength);
    }
    onChange(val);
  };
  return (
    <div>
      <label className="font-medium text-sm">{label} *</label>
      <input
        type={type}
        disabled={disabled}
        value={value}
        onChange={handleChange}
        className={`w-full mt-1 p-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200
          ${error ? "border-red-400" : "border-gray-200"}
          ${disabled ? "bg-gray-100" : ""}`}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

function Select({ label, value, onChange, options, error, disabled }) {
  return (
    <div>
      <label className="font-medium text-sm">{label} *</label>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full mt-1 p-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200
          ${error ? "border-red-400" : "border-gray-200"}
          ${disabled ? "bg-gray-100 opacity-60" : ""}`}
      >
        <option value="">Select {label}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}