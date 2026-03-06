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
import React, { useMemo, useState, useEffect } from "react";
import { Search, Pencil } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

/* ================= STORAGE ================= */
const STORAGE_KEY = "student-management-data";

/* ================= DROPDOWN DATA ================= */
const COURSES = [
  { id: "CSE101", name: "Computer Science", department: "Engineering" },
  { id: "IT201", name: "Information Technology", department: "Engineering" },
  { id: "BBA301", name: "Business Administration", department: "Management" },
];

const SEMESTERS = ["Semester 1", "Semester 2", "Semester 3", "Semester 4"];
const SECTIONS = ["A", "B", "C"];
const YEARS = ["2022", "2023", "2024", "2025"];

/* ================= SAMPLE DATA ================= */
const initialStudents = [
  {
    id: "CS-2023-045",
    fullname: "Michael Chen",
    email: "michael.c@campus.edu",
    phone: "9876543210",
    address: "Surat, Gujarat",
    courseId: "CSE101",
    courseName: "Computer Science",
    department: "Engineering",
    semester: "Semester 4",
    section: "A",
    year: "2023",
    username: "michael.chen",
    password: "",
    status: true,
  },
];

export default function StudentManagement() {
  const { open } = useSidebar();

  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialStudents;
  });

  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editStudent, setEditStudent] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.id.toLowerCase().includes(q) ||
        s.fullname.toLowerCase().includes(q)
    );
  }, [search, students]);

  const addStudent = (data) => {
    setStudents((prev) => [data, ...prev]);
    setShowAdd(false);
  };

  const updateStudent = (data) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === data.id ? data : s))
    );
    setEditStudent(null);
  };

  const toggleStatus = (id) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: !s.status } : s
      )
    );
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
            <h1 className="text-xl font-bold">Student Management</h1>
            <p className="text-sm text-gray-500">
              Manage student login credentials and academic details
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
                placeholder="Search by Roll No or Name..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border text-sm"
              />
            </div>

            <button
              onClick={() => setShowAdd(true)}
              className="bg-blue-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-blue-700"
            >
              + Add New Student
            </button>
          </div>
        </div>
      </header>

      {/* ================= TABLE ================= */}
      <main className="pt-10 px-8 pb-8">
        <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4 text-left">ROLL NO</th>
                <th className="p-4 text-left">FULL NAME</th>
                <th className="p-4 text-left">EMAIL</th>
                <th className="p-4 text-left">PHONE</th>
                <th className="p-4 text-left">COURSE</th>
                <th className="p-4 text-left">DEPT</th>
                <th className="p-4 text-left">SEM</th>
                <th className="p-4 text-left">SECTION</th>
                <th className="p-4 text-left">YEAR</th>
                <th className="p-4 text-center">STATUS</th>
                <th className="p-4 text-center">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="border-t hover:bg-gray-50">
                  <td className="p-4 font-medium">{s.id}</td>
                  <td className="p-4">{s.fullname}</td>
                  <td className="p-4">{s.email}</td>
                  <td className="p-4">{s.phone}</td>
                  <td className="p-4">{s.courseName}</td>
                  <td className="p-4">{s.department}</td>
                  <td className="p-4">{s.semester}</td>
                  <td className="p-4">{s.section}</td>
                  <td className="p-4">{s.year}</td>

                  <td className="p-4 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        s.status
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {s.status ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="p-4 text-center">
                    <div className="flex justify-center gap-4">
                      <button onClick={() => setEditStudent(s)}>
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => toggleStatus(s.id)}
                        className={`relative w-11 h-6 rounded-full ${
                          s.status ? "bg-green-500" : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 bg-white rounded-full transition ${
                            s.status ? "left-5" : "left-1"
                          }`}
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {showAdd && (
        <StudentModal
          title="Add New Student"
          students={students}
          onClose={() => setShowAdd(false)}
          onSave={addStudent}
        />
      )}

      {editStudent && (
        <StudentModal
          title="Edit Student"
          data={editStudent}
          students={students}
          isEdit
          onClose={() => setEditStudent(null)}
          onSave={updateStudent}
        />
      )}
    </div>
  );
}

/* ================= MODAL ================= */
function StudentModal({ title, data, students, onClose, onSave, isEdit }) {
  const [form, setForm] = useState(
    data || {
      id: "",
      fullname: "",
      email: "",
      phone: "",
      address: "",
      courseId: "",
      courseName: "",
      department: "",
      semester: "",
      section: "",
      year: "",
      username: "",
      password: "",
      confirmPassword: "",
      status: true,
    }
  );

  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};

    if (!form.id) e.id = "Roll number required";
    else if (!isEdit && students.some((s) => s.id === form.id))
      e.id = "Roll number already exists";

    if (!form.fullname) e.fullname = "Full name required";
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (!/^\d{10}$/.test(form.phone)) e.phone = "10 digit phone required";
    if (!form.courseId) e.courseId = "Course required";
    if (!form.department) e.department = "Department required";
    if (!form.semester) e.semester = "Semester required";
    if (!form.section) e.section = "Section required";
    if (!form.year) e.year = "Year required";
    if (!form.username) e.username = "Username required";

    if (!isEdit) {
      if (!form.password) e.password = "Password required";
      if (form.password !== form.confirmPassword)
        e.confirmPassword = "Passwords do not match";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[900px] rounded-xl shadow-lg">
        <div className="p-6 border-b flex justify-between">
          <div>
            <h2 className="font-bold text-lg">{title}</h2>
            <p className="text-sm text-gray-500">
              Enter the student’s personal details and create their account.
            </p>
          </div>
          <button onClick={onClose}>✕</button>
        </div>

        <div className="p-6 grid grid-cols-3 gap-4 text-sm">
          <Input label="Roll Number" disabled={isEdit} value={form.id} onChange={(v) => setForm({ ...form, id: v })} error={errors.id} />
          <Input label="Full Name" value={form.fullname} onChange={(v) => setForm({ ...form, fullname: v })} error={errors.fullname} />
          <Input label="Email Address" value={form.email} onChange={(v) => setForm({ ...form, email: v })} error={errors.email} />

          {/* 🔒 Phone Number FIXED HERE */}
          <Input
            label="Phone Number"
            value={form.phone}
            numeric
            maxLength={10}
            onChange={(v) => setForm({ ...form, phone: v })}
            error={errors.phone}
          />

          <Input label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
          <Select label="Course" options={COURSES.map(c => c.name)} value={form.courseName} onChange={(v) => {
            const c = COURSES.find(x => x.name === v);
            setForm({ ...form, courseName: v, courseId: c.id, department: c.department });
          }} error={errors.courseId} />
          <Select label="Department" options={[...new Set(COURSES.map(c => c.department))]} value={form.department} onChange={(v) => setForm({ ...form, department: v })} error={errors.department} />
          <Select label="Semester" options={SEMESTERS} value={form.semester} onChange={(v) => setForm({ ...form, semester: v })} error={errors.semester} />
          <Select label="Class / Section" options={SECTIONS} value={form.section} onChange={(v) => setForm({ ...form, section: v })} error={errors.section} />
          <Select label="Year" options={YEARS} value={form.year} onChange={(v) => setForm({ ...form, year: v })} error={errors.year} />
        </div>

        <div className="px-6 pb-6 grid grid-cols-2 gap-4 text-sm border-t">
          <Input label="Username" value={form.username} onChange={(v) => setForm({ ...form, username: v })} error={errors.username} />
          {!isEdit && (
            <>
              <Input type="password" label="Password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} error={errors.password} />
              <Input type="password" label="Confirm Password" value={form.confirmPassword} onChange={(v) => setForm({ ...form, confirmPassword: v })} error={errors.confirmPassword} />
            </>
          )}
        </div>

        <div className="p-6 border-t flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 border rounded-lg">
            Cancel
          </button>
          <button onClick={submit} className="px-6 py-2 bg-blue-600 text-white rounded-lg">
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
      <label className="font-medium">{label} *</label>
      <input
        type={type}
        disabled={disabled}
        value={value}
        onChange={handleChange}
        className={`w-full mt-1 p-2 border rounded-lg ${error && "border-red-400"} ${disabled && "bg-gray-100"}`}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

function Select({ label, options, value, onChange, error }) {
  return (
    <div>
      <label className="font-medium">{label} *</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full mt-1 p-2 border rounded-lg ${error && "border-red-400"}`}
      >
        <option value="">Select {label}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}