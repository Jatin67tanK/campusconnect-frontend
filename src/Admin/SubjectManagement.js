// import React, { useMemo, useState, useEffect } from "react";
// import { Search, Pencil } from "lucide-react";
// import { useSidebar } from "../Context/SidebarContext";

// /* ================= LOCAL STORAGE KEY ================= */
// const STORAGE_KEY = "subject-management-data";

// /* ================= DROPDOWN DATA ================= */
// const COURSES = ["B.Tech", "M.Tech", "BCA", "MCA"];
// const SEMESTERS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

// /* ================= SAMPLE DATA ================= */
// const initialSubjects = [
//   {
//     code: "CS101",
//     name: "Intro to Computer Science",
//     course: "B.Tech",
//     semester: "1st",
//     faculty: "Dr. Alan Turing",
//     status: true,
//   },
//   {
//     code: "CS102",
//     name: "Data Structures",
//     course: "B.Tech",
//     semester: "2nd",
//     faculty: "Prof. Grace Hopper",
//     status: true,
//   },
// ];

// export default function SubjectManagement() {
//   const { open } = useSidebar();

//   const [subjects, setSubjects] = useState(() => {
//     const saved = localStorage.getItem(STORAGE_KEY);
//     return saved ? JSON.parse(saved) : initialSubjects;
//   });

//   const [search, setSearch] = useState("");
//   const [showAdd, setShowAdd] = useState(false);
//   const [editSubject, setEditSubject] = useState(null);

//   useEffect(() => {
//     localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
//   }, [subjects]);

//   useEffect(() => {
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }, []);

//   const filtered = useMemo(() => {
//     const q = search.toLowerCase();
//     return subjects.filter(
//       (s) =>
//         s.code.toLowerCase().includes(q) ||
//         s.name.toLowerCase().includes(q)
//     );
//   }, [search, subjects]);

//   const addSubject = (data) => {
//     setSubjects((prev) => [data, ...prev]);
//     setShowAdd(false);
//   };

//   const updateSubject = (data) => {
//     setSubjects((prev) =>
//       prev.map((s) => (s.code === data.code ? data : s))
//     );
//     setEditSubject(null);
//   };

//   const toggleStatus = (code) => {
//     setSubjects((prev) =>
//       prev.map((s) =>
//         s.code === code ? { ...s, status: !s.status } : s
//       )
//     );
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 overflow-x-hidden">

//       {/* ================= HEADER ================= */}
//       <header
//         className={`fixed top-0 z-30 bg-white border-b transition-all duration-300
//         ${open ? "left-64" : "left-20"} right-0`}
//       >
//         <div className="h-16 px-8 flex justify-between items-center">
//           <div>
//             <h1 className="text-xl font-bold">Subject Management</h1>
//             <p className="text-sm text-gray-500">
//               Create subjects and assign them to faculty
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
//                 placeholder="Search by Code or Name"
//                 className="w-full h-10 pl-10 pr-4 rounded-xl border text-sm"
//               />
//             </div>

//             <button
//               onClick={() => setShowAdd(true)}
//               className="bg-violet-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-violet-700"
//             >
//               + Add New Subject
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
//                 <th className="p-4 text-left">CODE</th>
//                 <th className="p-4 text-left">SUBJECT NAME</th>
//                 <th className="p-4 text-left">COURSE</th>
//                 <th className="p-4 text-left">SEMESTER</th>
//                 <th className="p-4 text-left">FACULTY</th>
//                 <th className="p-4 text-center">STATUS</th>
//                 <th className="p-4 text-center">ACTIONS</th>
//               </tr>
//             </thead>

//             <tbody>
//               {filtered.length === 0 && (
//                 <tr>
//                   <td colSpan="7" className="p-6 text-center text-gray-500">
//                     No subjects found
//                   </td>
//                 </tr>
//               )}

//               {filtered.map((s) => (
//                 <tr key={s.code} className="border-t hover:bg-gray-50 transition">
//                   <td className="p-4 font-medium">{s.code}</td>
//                   <td className="p-4">{s.name}</td>
//                   <td className="p-4">{s.course}</td>
//                   <td className="p-4">{s.semester}</td>
//                   <td className="p-4">{s.faculty}</td>

//                   <td className="p-4 text-center">
//                     <span
//                       className={`px-3 py-1 rounded-full text-xs font-semibold
//                       ${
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
//                       <button
//                         onClick={() => setEditSubject(s)}
//                         className="text-gray-500 hover:text-violet-600"
//                       >
//                         <Pencil size={16} />
//                       </button>

//                       <button
//                         onClick={() => toggleStatus(s.code)}
//                         className={`relative w-11 h-6 rounded-full
//                         ${s.status ? "bg-green-500" : "bg-gray-300"}`}
//                       >
//                         <span
//                           className={`absolute top-0.5 h-5 w-5 bg-white rounded-full transition
//                           ${s.status ? "left-5" : "left-1"}`}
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
//         <SubjectModal
//           title="Add New Subject"
//           subjects={subjects}
//           onClose={() => setShowAdd(false)}
//           onSave={addSubject}
//         />
//       )}

//       {editSubject && (
//         <SubjectModal
//           title="Edit Subject"
//           data={editSubject}
//           subjects={subjects}
//           isEdit
//           onClose={() => setEditSubject(null)}
//           onSave={updateSubject}
//         />
//       )}
//     </div>
//   );
// }

// /* ================= MODAL ================= */
// function SubjectModal({ title, data, subjects, onClose, onSave, isEdit }) {
//   const [form, setForm] = useState(
//     data || {
//       code: "",
//       name: "",
//       course: "",
//       semester: "",
//       faculty: "",
//       status: true,
//     }
//   );

//   const [errors, setErrors] = useState({});

//   const validate = () => {
//     const e = {};

//     if (!form.code) e.code = "Subject code is required";
//     else if (!isEdit && subjects.some((s) => s.code === form.code))
//       e.code = "Subject code already exists";

//     if (!form.name) e.name = "Subject name is required";
//     if (!form.course) e.course = "Course is required";
//     if (!form.semester) e.semester = "Semester is required";
//     if (!form.faculty) e.faculty = "Faculty is required";

//     setErrors(e);
//     return Object.keys(e).length === 0;
//   };

//   const submit = () => {
//     if (!validate()) return;
//     onSave(form);
//   };

//   return (
//     <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
//       <div className="bg-white w-[720px] rounded-xl shadow-lg">
//         <div className="p-6 border-b flex justify-between">
//           <div>
//             <h2 className="font-bold text-lg">{title}</h2>
//             <p className="text-sm text-gray-500">
//               {isEdit
//                 ? "Update subject details"
//                 : "Create a new academic subject"}
//             </p>
//           </div>
//           <button onClick={onClose}>✕</button>
//         </div>

//         <div className="p-6 grid grid-cols-2 gap-4 text-sm">
//           {/* Subject Code */}
//           <div>
//             <label className="font-medium">Subject Code *</label>
//             <input
//               disabled={isEdit}
//               value={form.code}
//               onChange={(e) =>
//                 setForm({ ...form, code: e.target.value })
//               }
//               className={`w-full mt-1 p-2 border rounded-lg ${
//                 errors.code ? "border-red-400" : ""
//               }`}
//             />
//             {errors.code && (
//               <p className="text-xs text-red-500 mt-1">{errors.code}</p>
//             )}
//           </div>

//           {/* Subject Name */}
//           <div>
//             <label className="font-medium">Subject Name *</label>
//             <input
//               value={form.name}
//               onChange={(e) =>
//                 setForm({ ...form, name: e.target.value })
//               }
//               className={`w-full mt-1 p-2 border rounded-lg ${
//                 errors.name ? "border-red-400" : ""
//               }`}
//             />
//             {errors.name && (
//               <p className="text-xs text-red-500 mt-1">{errors.name}</p>
//             )}
//           </div>

//           {/* Course Dropdown */}
//           <div>
//             <label className="font-medium">Course *</label>
//             <select
//               value={form.course}
//               onChange={(e) =>
//                 setForm({ ...form, course: e.target.value })
//               }
//               className={`w-full mt-1 p-2 border rounded-lg ${
//                 errors.course ? "border-red-400" : ""
//               }`}
//             >
//               <option value="">Select Course</option>
//               {COURSES.map((c) => (
//                 <option key={c} value={c}>{c}</option>
//               ))}
//             </select>
//             {errors.course && (
//               <p className="text-xs text-red-500 mt-1">{errors.course}</p>
//             )}
//           </div>

//           {/* Semester Dropdown */}
//           <div>
//             <label className="font-medium">Semester *</label>
//             <select
//               value={form.semester}
//               onChange={(e) =>
//                 setForm({ ...form, semester: e.target.value })
//               }
//               className={`w-full mt-1 p-2 border rounded-lg ${
//                 errors.semester ? "border-red-400" : ""
//               }`}
//             >
//               <option value="">Select Semester</option>
//               {SEMESTERS.map((s) => (
//                 <option key={s} value={s}>{s}</option>
//               ))}
//             </select>
//             {errors.semester && (
//               <p className="text-xs text-red-500 mt-1">{errors.semester}</p>
//             )}
//           </div>

//           {/* Faculty */}
//           <div>
//             <label className="font-medium">Assigned Faculty *</label>
//             <input
//               value={form.faculty}
//               onChange={(e) =>
//                 setForm({ ...form, faculty: e.target.value })
//               }
//               className={`w-full mt-1 p-2 border rounded-lg ${
//                 errors.faculty ? "border-red-400" : ""
//               }`}
//             />
//             {errors.faculty && (
//               <p className="text-xs text-red-500 mt-1">{errors.faculty}</p>
//             )}
//           </div>
//         </div>

//         <div className="p-6 border-t flex justify-end gap-3">
//           <button onClick={onClose} className="px-4 py-2 border rounded-lg">
//             Cancel
//           </button>
//           <button
//             onClick={submit}
//             className="px-5 py-2 bg-violet-600 text-white rounded-lg"
//           >
//             {isEdit ? "Update Subject" : "Save Subject"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }


import React, { useMemo, useState, useEffect } from "react";
import { Search, Pencil } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

const SEMESTERS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

export default function SubjectManagement() {
  const { open } = useSidebar();

  const [subjects, setSubjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editSubject, setEditSubject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubjects();
    fetchCourses();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const res = await api.get("admin/subjects");
      setSubjects(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch subjects", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await api.get("admin/courses");
      setCourses(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch courses", err);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return subjects.filter(
      (s) =>
        String(s.subjectId).toLowerCase().includes(q) ||
        s.subjectName?.toLowerCase().includes(q)
    );
  }, [search, subjects]);

  const addSubject = async (data) => {
    try {
      const res = await api.post("admin/subject", data);
      if (res.data.status === "SUCCESS") {
        setShowAdd(false);
        fetchSubjects();
      } else {
        alert(res.data.message || "Failed to create subject");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create subject");
    }
  };

  const updateSubject = async (data) => {
    try {
      const res = await api.put(`admin/subject/${data.subjectId}`, data);
      if (res.data.status === "SUCCESS") {
        setEditSubject(null);
        fetchSubjects();
      } else {
        alert(res.data.message || "Failed to update subject");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update subject");
    }
  };

  const toggleStatus = async (s) => {
    try {
      await api.put(`admin/subject/${s.subjectId}/toggle-status`);
      fetchSubjects();
    } catch (err) {
      console.error("Failed to toggle status", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 z-30 bg-white border-b transition-all duration-300
        ${open ? "left-64" : "left-20"} right-0`}
      >
        <div className="h-16 px-8 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">Subject Management</h1>
            <p className="text-sm text-gray-500">
              Create subjects and assign them to faculty
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-72 hidden md:block">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Code or Name"
                className="w-full h-10 pl-10 pr-4 rounded-xl border text-sm"
              />
            </div>

            <button
              onClick={() => setShowAdd(true)}
              className="bg-violet-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-violet-700"
            >
              + Add New Subject
            </button>
          </div>
        </div>
      </header>

      {/* ================= TABLE ================= */}
      <main className="pt-20 px-8 pb-8">
        <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4 text-left">CODE</th>
                <th className="p-4 text-left">SUBJECT NAME</th>
                <th className="p-4 text-left">COURSE</th>
                <th className="p-4 text-left">SEMESTER</th>
                <th className="p-4 text-left">FACULTY</th>
                <th className="p-4 text-center">STATUS</th>
                <th className="p-4 text-center">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">No subjects found</td></tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.subjectId} className="border-t hover:bg-gray-50 transition">
                    <td className="p-4 font-medium">{s.subjectId}</td>
                    <td className="p-4">{s.subjectName}</td>

                    {/* Directly access the flat keys from your Java Map */}
                    <td className="p-4">{s.courseName || "—"}</td>
                    <td className="p-4">{s.semester || "—"}</td>
                    <td className="p-4">{s.facultyName || "—"}</td>

                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${s.active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                        }`}>
                        {s.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* ACTIONS Toggle - Use s.active directly */}
                    <td className="p-4 text-center">
                      <div className="flex justify-center gap-4">
                        <button onClick={() => setEditSubject(s)} className="text-gray-500 hover:text-violet-600">
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => toggleStatus(s)}
                          className={`relative w-11 h-6 rounded-full transition ${s.active ? "bg-green-500" : "bg-gray-300"}`}
                        >
                          <span className={`absolute top-0.5 h-5 w-5 bg-white rounded-full transition ${s.active ? "left-5" : "left-1"}`} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {showAdd && (
        <SubjectModal
          title="Add New Subject"
          courses={courses}
          onClose={() => setShowAdd(false)}
          onSave={addSubject}
        />
      )}

      {editSubject && (
        <SubjectModal
          title="Edit Subject"
          data={editSubject}
          courses={courses}
          isEdit
          onClose={() => setEditSubject(null)}
          onSave={updateSubject}
        />
      )}
    </div>
  );
}

/* ================= MODAL ================= */
function SubjectModal({ title, data, courses, onClose, onSave, isEdit }) {
  const [form, setForm] = useState(
    data
      ? {
        subjectId: data.subjectId,
        subjectName: data.subjectName || "",
        courseId: data.classMaster?.course?.courseId || "", // Access nested data
        semester: data.classMaster?.semester?.toString() || "", // Access nested data
        facultyId: data.faculty?.facultyId || "",
      }
      : {
        subjectName: "",
        courseId: "",
        semester: "",
        facultyId: "",
      }
  );

  const [faculties, setFaculties] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    api.get("admin/faculties")
      .then((res) => setFaculties(res.data.data || []))
      .catch(() => { });
  }, []);

  const validate = () => {
    const e = {};
    if (!form.subjectCode?.trim()) e.subjectCode = "Subject code is required";
    if (!form.subjectName?.trim()) e.subjectName = "Subject name is required";
    if (!form.courseId) e.courseId = "Course is required";
    if (!form.semester) e.semester = "Semester is required";
    if (!form.facultyId) e.facultyId = "Faculty is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[720px] rounded-xl shadow-lg">
        <div className="p-6 border-b flex justify-between">
          <div>
            <h2 className="font-bold text-lg">{title}</h2>
            <p className="text-sm text-gray-500">
              {isEdit ? "Update subject details" : "Create a new academic subject"}
            </p>
          </div>
          <button onClick={onClose}>✕</button>
        </div>

        <div className="p-6 grid grid-cols-2 gap-4 text-sm">
          {/* Subject Code */}
          <div>
            <label className="font-medium">Subject Code *</label>
            <input
              disabled={isEdit}
              value={form.subjectCode}
              onChange={(e) => setForm({ ...form, subjectCode: e.target.value })}
              className={`w-full mt-1 p-2 border rounded-lg ${errors.subjectCode ? "border-red-400" : ""} ${isEdit ? "bg-gray-100" : ""}`}
            />
            {errors.subjectCode && <p className="text-xs text-red-500 mt-1">{errors.subjectCode}</p>}
          </div>

          {/* Subject Name */}
          <div>
            <label className="font-medium">Subject Name *</label>
            <input
              value={form.subjectName}
              onChange={(e) => setForm({ ...form, subjectName: e.target.value })}
              className={`w-full mt-1 p-2 border rounded-lg ${errors.subjectName ? "border-red-400" : ""}`}
            />
            {errors.subjectName && <p className="text-xs text-red-500 mt-1">{errors.subjectName}</p>}
          </div>

          {/* Course */}
          <div>
            <label className="font-medium">Course *</label>
            <select
              value={form.courseId}
              onChange={(e) => setForm({ ...form, courseId: e.target.value })}
              className={`w-full mt-1 p-2 border rounded-lg ${errors.courseId ? "border-red-400" : ""}`}
            >
              <option value="">Select Course</option>
              {courses.map((c) => (
                <option key={c.courseId} value={c.courseId}>{c.courseName}</option>
              ))}
            </select>
            {errors.courseId && <p className="text-xs text-red-500 mt-1">{errors.courseId}</p>}
          </div>

          {/* Semester */}
          <div>
            <label className="font-medium">Semester *</label>
            <select
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              className={`w-full mt-1 p-2 border rounded-lg ${errors.semester ? "border-red-400" : ""}`}
            >
              <option value="">Select Semester</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {errors.semester && <p className="text-xs text-red-500 mt-1">{errors.semester}</p>}
          </div>

          {/* Faculty */}
          <div>
            <label className="font-medium">Assigned Faculty *</label>
            <select
              value={form.facultyId}
              onChange={(e) => setForm({ ...form, facultyId: e.target.value })}
              className={`w-full mt-1 p-2 border rounded-lg ${errors.facultyId ? "border-red-400" : ""}`}
            >
              <option value="">Select Faculty</option>
              {faculties.map((f) => (
                <option key={f.facultyId} value={f.facultyId}>{f.facultyName}</option>
              ))}
            </select>
            {errors.facultyId && <p className="text-xs text-red-500 mt-1">{errors.facultyId}</p>}
          </div>
        </div>

        <div className="p-6 border-t flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 border rounded-lg">
            Cancel
          </button>
          <button
            onClick={submit}
            className="px-5 py-2 bg-violet-600 text-white rounded-lg font-semibold hover:bg-violet-700"
          >
            {isEdit ? "Update Subject" : "Save Subject"}
          </button>
        </div>
      </div>
    </div>
  );
}