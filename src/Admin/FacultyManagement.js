import React, { useMemo, useState, useEffect } from "react";
import { Search, Pencil } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

/* ================= DROPDOWN DATA ================= */
const COURSES = ["B.Tech", "M.Tech", "BCA", "MCA"];
const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"];

/* ================= SAMPLE DATA ================= */
const initialFaculty = [
  {
    id: "FAC-2024-892",
    name: "Dr. Sarah Jenkins",
    username: "sjenkins_fac",
    email: "sarah.jenkins@campusconnect.edu",
    phone: "9876543210",
    course: "B.Tech",
    semester: "5",
    status: true,
  },
  {
    id: "FAC-2023-104",
    name: "Prof. Michael Chen",
    username: "mchen",
    email: "mchen@campusconnect.edu",
    phone: "9123456789",
    course: "M.Tech",
    semester: "3",
    status: false,
  },
];

export default function FacultyManagement() {
  const { open } = useSidebar();

  const [faculty, setFaculty] = useState(initialFaculty);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editFaculty, setEditFaculty] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return faculty.filter(
      (f) =>
        f.id.toLowerCase().includes(q) ||
        f.name.toLowerCase().includes(q)
    );
  }, [search, faculty]);

  const toggleStatus = (id) => {
    setFaculty((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, status: !f.status } : f
      )
    );
  };

  const addFaculty = (data) => {
    setFaculty((prev) => [data, ...prev]);
    setShowAdd(false);
  };

  const updateFaculty = (data) => {
    setFaculty((prev) =>
      prev.map((f) => (f.id === data.id ? data : f))
    );
    setEditFaculty(null);
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 overflow-x-hidden">
      {/* HEADER */}
      <header
        className={`fixed top-0 z-30 bg-white border-b transition-all duration-300
        ${open ? "left-64" : "left-20"} right-0`}
      >
        <div className="h-16 px-8 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Faculty Management</h1>
            <p className="text-sm text-gray-500">
              Manage faculty login credentials and account status
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden lg:block w-72">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Faculty ID or Name"
                className="w-full h-10 pl-10 pr-4 rounded-xl border text-sm"
              />
            </div>

            <button
              onClick={() => setShowAdd(true)}
              className="bg-violet-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-violet-700"
            >
              + Add New Faculty
            </button>
          </div>
        </div>
      </header>

      {/* TABLE */}
      <main className="pt-10 px-8 pb-6">
        <div className="bg-white rounded-2xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4 text-left">FACULTY ID</th>
                <th className="p-4 text-left">FACULTY NAME</th>
                <th className="p-4 text-left">USERNAME</th>
                <th className="p-4 text-left">STATUS</th>
                <th className="p-4 text-left">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((f) => (
                <tr key={f.id} className="border-t hover:bg-gray-50">
                  <td className="p-4 font-medium">{f.id}</td>
                  <td className="p-4">{f.name}</td>
                  <td className="p-4">{f.username}</td>
                  <td className="p-4">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold
                      ${
                        f.status
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {f.status ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setEditFaculty(f)}
                        className="text-gray-500 hover:text-violet-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => toggleStatus(f.id)}
                        className={`relative w-11 h-6 rounded-full
                        ${f.status ? "bg-green-500" : "bg-gray-300"}`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 bg-white rounded-full transition
                          ${f.status ? "left-5" : "left-1"}`}
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-gray-500">
                    No faculty found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {showAdd && (
        <FacultyModal
          title="Add New Faculty"
          facultyList={faculty}
          onClose={() => setShowAdd(false)}
          onSave={addFaculty}
        />
      )}

      {editFaculty && (
        <FacultyModal
          title="Edit Faculty"
          data={editFaculty}
          facultyList={faculty}
          onClose={() => setEditFaculty(null)}
          onSave={updateFaculty}
          isEdit
        />
      )}
    </div>
  );
}

/* ================= MODAL ================= */
function FacultyModal({ title, data, facultyList, onClose, onSave, isEdit }) {
  const [form, setForm] = useState(
    data || {
      id: "",
      name: "",
      username: "",
      email: "",
      phone: "",
      course: "",
      semester: "",
      status: true,
    }
  );

  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};

    if (!form.id) e.id = "Faculty ID is required";
    else if (!isEdit && facultyList.some((f) => f.id === form.id))
      e.id = "Faculty ID already exists";

    if (!form.name) e.name = "Faculty name is required";
    if (!form.username) e.username = "Username is required";

    if (!form.email)
      e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email address";

    if (!form.phone)
      e.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phone))
      e.phone = "Phone number must be exactly 10 digits";

    if (!form.course) e.course = "Course is required";
    if (!form.semester) e.semester = "Semester is required";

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
          <h2 className="font-bold text-lg">{title}</h2>
          <button onClick={onClose}>✕</button>
        </div>

        <div className="p-6 grid grid-cols-2 gap-4 text-sm">
          {/* ID */}
          <Field label="Faculty ID *" error={errors.id}>
            <input
              disabled={isEdit}
              value={form.id}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
              className="w-full mt-1 p-2 border rounded-lg"
            />
          </Field>

          {/* NAME */}
          <Field label="Faculty Name *" error={errors.name}>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full mt-1 p-2 border rounded-lg"
            />
          </Field>

          {/* USERNAME */}
          <Field label="Username *" error={errors.username}>
            <input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full mt-1 p-2 border rounded-lg"
            />
          </Field>

          {/* EMAIL */}
          <Field label="Email *" error={errors.email}>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full mt-1 p-2 border rounded-lg"
            />
          </Field>

          {/* PHONE */}
          <Field label="Phone Number *" error={errors.phone}>
            <input
              value={form.phone}
              onChange={(e) =>
                setForm({
                  ...form,
                  phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                })
              }
              className="w-full mt-1 p-2 border rounded-lg"
            />
          </Field>

          {/* COURSE */}
          <Field label="Course *" error={errors.course}>
            <select
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className="w-full mt-1 p-2 border rounded-lg"
            >
              <option value="">Select Course</option>
              {COURSES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>

          {/* SEMESTER */}
          <Field label="Semester *" error={errors.semester}>
            <select
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              className="w-full mt-1 p-2 border rounded-lg"
            >
              <option value="">Select Semester</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="p-6 border-t flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 border rounded-lg">
            Cancel
          </button>
          <button
            onClick={submit}
            className="px-5 py-2 bg-violet-600 text-white rounded-lg"
          >
            {isEdit ? "Update Faculty" : "Save Faculty"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= FIELD WRAPPER ================= */
function Field({ label, error, children }) {
  return (
    <div>
      <label className="font-medium">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}