import React, { useState, useEffect, useMemo } from "react";
import { Search, Pencil, Trash2, Plus, ChevronRight, Building2, BookOpen } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import axios from "axios";

const API = "http://localhost:8080/admin";

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

/* ═══════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════ */
export default function DepartmentManagement() {
  const { open } = useSidebar();

  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [courses, setCourses] = useState([]);
  const [hods, setHods] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deptModal, setDeptModal] = useState(null);
  const [courseModal, setCourseModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // ── Fetch ──────────────────────────────────────
  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/departments`, authHeaders());
      setDepartments(res.data.data || []);
    } catch {
      setError("Failed to load departments");
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async (deptId) => {
    try {
      const res = await axios.get(`${API}/courses/by-department/${deptId}`, authHeaders());
      setCourses(res.data.data || []);
    } catch {
      setCourses([]);
    }
  };

const fetchHods = async () => {
    try {
      // try your actual HOD endpoint — change if different
      const res = await axios.get(`${API}/hods`, authHeaders());
      console.log("HODs raw response:", res.data);
      // handle different response structures
      const data = res.data?.data || res.data?.content || res.data || [];
      setHods(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("HODs fetch failed:", err.response?.status, err.response?.data);
      setHods([]); // silently fail — dropdown shows empty
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchHods();
  }, []);

  useEffect(() => {
    if (selectedDept) fetchCourses(selectedDept.departmentId);
  }, [selectedDept]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return departments.filter((d) =>
      d.departmentName.toLowerCase().includes(q)
    );
  }, [search, departments]);

  // ── Department CRUD ────────────────────────────
  const saveDepartment = async (data) => {
    try {
      if (data.departmentId) {
        const { departmentId, ...body } = data;
        await axios.put(`${API}/department/${departmentId}`, body, authHeaders());
      } else {
        await axios.post(`${API}/department`, data, authHeaders());
      }
      setDeptModal(null);
      fetchDepartments();
      if (selectedDept?.departmentId === data.departmentId) {
        setSelectedDept((prev) => ({ ...prev, ...data }));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save department");
    }
  };

  const deleteDepartment = async (id) => {
    try {
      await axios.delete(`${API}/department/${id}`, authHeaders());
      setDeleteConfirm(null);
      if (selectedDept?.departmentId === id) setSelectedDept(null);
      fetchDepartments();
    } catch (err) {
      alert(err.response?.data?.message || "Cannot delete — courses may be linked");
      setDeleteConfirm(null);
    }
  };

  // ── Course CRUD ────────────────────────────────
  const saveCourse = async (data) => {
    try {
      if (data.courseId) {
        await axios.put(`${API}/course/${data.courseId}`, data, authHeaders());
      } else {
        await axios.post(`${API}/course`, { ...data, departmentId: selectedDept.departmentId }, authHeaders());
      }
      setCourseModal(null);
      fetchCourses(selectedDept.departmentId);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save course");
    }
  };

  const deleteCourse = async (id) => {
    try {
      await axios.delete(`${API}/course/${id}`, authHeaders());
      setDeleteConfirm(null);
      fetchCourses(selectedDept.departmentId);
    } catch (err) {
      alert(err.response?.data?.message || "Cannot delete course");
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* HEADER */}
      <header
        className={`fixed top-0 z-30 bg-white border-b transition-all duration-300
        ${open ? "left-64" : "left-20"} right-0`}
      >
        <div className="h-16 px-8 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Department Management</h1>
            <p className="text-sm text-gray-500">Manage departments and their courses</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative w-72 hidden md:block">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search departments..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-purple-200"
              />
            </div>
            <button
              onClick={() => setDeptModal("add")}
              className="bg-purple-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-purple-700 flex items-center gap-2"
            >
              <Plus size={16} /> Add Department
            </button>
          </div>
        </div>
      </header>

      {/* MAIN — split panel */}
      <main className="pt-20 px-6 pb-8">
        <div className="flex gap-6">

          {/* LEFT — Department list */}
          <div className={`${selectedDept ? "w-1/2" : "w-full"} transition-all duration-300`}>
            {loading ? (
              <div className="flex justify-center py-20 text-gray-400">Loading...</div>
            ) : error ? (
              <div className="text-red-500 text-center py-10">{error}</div>
            ) : (
              <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase tracking-wide">
                    <tr>
                      <th className="p-4 text-left">#</th>
                      <th className="p-4 text-left">Department Name</th>
                      <th className="p-4 text-left">HOD</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center py-12 text-gray-400">
                          <Building2 size={32} className="mx-auto mb-2 opacity-30" />
                          No departments found
                        </td>
                      </tr>
                    ) : (
                      filtered.map((dept, i) => (
                        <tr
                          key={dept.departmentId}
                          onClick={() => setSelectedDept(dept)}
                          className={`border-t cursor-pointer transition ${
                            selectedDept?.departmentId === dept.departmentId
                              ? "bg-purple-50"
                              : "hover:bg-gray-50"
                          }`}
                        >
                          <td className="p-4 text-gray-400">{i + 1}</td>
                          <td className="p-4 font-semibold text-gray-800">
                            <div className="flex items-center gap-2">
                              <Building2 size={15} className="text-purple-400" />
                              {dept.departmentName}
                            </div>
                          </td>
                          <td className="p-4 text-gray-500">
                            {dept.hod?.fullName || (
                              <span className="text-gray-300 italic">Not assigned</span>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="flex justify-center gap-3">
                              <button
                                onClick={(e) => { e.stopPropagation(); setDeptModal(dept); }}
                                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteConfirm({ type: "dept", id: dept.departmentId, name: dept.departmentName });
                                }}
                                className="p-1.5 rounded-lg hover:bg-red-50 text-red-400"
                              >
                                <Trash2 size={15} />
                              </button>
                              <ChevronRight size={15} className="text-gray-300 self-center" />
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* RIGHT — Course panel */}
          {selectedDept && (
            <div className="w-1/2 transition-all duration-300">
              <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
                <div className="p-5 border-b flex justify-between items-center">
                  <div>
                    <h2 className="font-bold text-gray-800 flex items-center gap-2">
                      <BookOpen size={16} className="text-purple-500" />
                      {selectedDept.departmentName} — Courses
                    </h2>
                    <p className="text-xs text-gray-400 mt-0.5">{courses.length} course(s)</p>
                  </div>
                  <button
                    onClick={() => setCourseModal("add")}
                    className="bg-purple-600 text-white px-4 h-9 rounded-lg text-sm font-semibold hover:bg-purple-700 flex items-center gap-1"
                  >
                    <Plus size={14} /> Add Course
                  </button>
                </div>

                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase tracking-wide">
                    <tr>
                      <th className="p-4 text-left">#</th>
                      <th className="p-4 text-left">Course Name</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="text-center py-10 text-gray-400">
                          <BookOpen size={28} className="mx-auto mb-2 opacity-30" />
                          No courses yet
                        </td>
                      </tr>
                    ) : (
                      courses.map((c, i) => (
                        <tr key={c.courseId} className="border-t hover:bg-gray-50">
                          <td className="p-4 text-gray-400">{i + 1}</td>
                          <td className="p-4 font-medium text-gray-800">{c.courseName}</td>
                          <td className="p-4">
                            <div className="flex justify-center gap-3">
                              <button
                                onClick={() => setCourseModal(c)}
                                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                onClick={() => setDeleteConfirm({ type: "course", id: c.courseId, name: c.courseName })}
                                className="p-1.5 rounded-lg hover:bg-red-50 text-red-400"
                              >
                                <Trash2 size={15} />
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
          )}
        </div>
      </main>

      {/* DEPARTMENT MODAL */}
      {deptModal && (
        <DepartmentModal
          data={deptModal === "add" ? null : deptModal}
          hods={hods}
          onClose={() => setDeptModal(null)}
          onSave={saveDepartment}
        />
      )}

      {/* COURSE MODAL */}
      {courseModal && (
        <CourseModal
          data={courseModal === "add" ? null : courseModal}
          departmentName={selectedDept?.departmentName}
          onClose={() => setCourseModal(null)}
          onSave={saveCourse}
        />
      )}

      {/* DELETE CONFIRM */}
      {deleteConfirm && (
        <ConfirmDelete
          name={deleteConfirm.name}
          onCancel={() => setDeleteConfirm(null)}
          onConfirm={() => {
            if (deleteConfirm.type === "dept") deleteDepartment(deleteConfirm.id);
            else deleteCourse(deleteConfirm.id);
          }}
        />
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   DEPARTMENT MODAL
═══════════════════════════════════════════════ */
function DepartmentModal({ data, hods, onClose, onSave }) {
  const isEdit = !!data;
  const [form, setForm] = useState({
    departmentId: data?.departmentId || null,
    departmentName: data?.departmentName || "",
    hodId: data?.hod?.hodId || "",
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.departmentName.trim()) e.departmentName = "Department name is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    const payload = {
      departmentName: form.departmentName,
      hodId: form.hodId ? Number(form.hodId) : null,
    };
    if (form.departmentId) payload.departmentId = form.departmentId;
    onSave(payload);
  };

  return (
    <Modal title={isEdit ? "Edit Department" : "Add New Department"} onClose={onClose}>
      <div className="p-6 space-y-5">
        <Field label="Department Name *" error={errors.departmentName}>
          <input
            value={form.departmentName}
            onChange={(e) => setForm({ ...form, departmentName: e.target.value })}
            placeholder="e.g. Computer Science & Engineering"
            className={fieldInputCls(errors.departmentName)}
          />
        </Field>
        <Field label="Assign HOD (optional)">
          <select
            value={form.hodId}
            onChange={(e) => setForm({ ...form, hodId: e.target.value })}
            className={fieldInputCls()}
          >
            <option value="">— Select HOD —</option>
            {hods.map((h) => (
              <option key={h.hodId} value={h.hodId}>{h.fullName}</option>
            ))}
          </select>
        </Field>
      </div>
      <ModalFooter onClose={onClose} onSave={submit} saveLabel={isEdit ? "Update Department" : "Save Department"} />
    </Modal>
  );
}

/* ═══════════════════════════════════════════════
   COURSE MODAL
═══════════════════════════════════════════════ */
function CourseModal({ data, departmentName, onClose, onSave }) {
  const isEdit = !!data;
  const [form, setForm] = useState({
    courseId: data?.courseId || null,
    courseName: data?.courseName || "",
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.courseName.trim()) e.courseName = "Course name is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    onSave(form);
  };

  return (
    <Modal title={isEdit ? "Edit Course" : `Add Course — ${departmentName}`} onClose={onClose}>
      <div className="p-6">
        <Field label="Course Name *" error={errors.courseName}>
          <input
            value={form.courseName}
            onChange={(e) => setForm({ ...form, courseName: e.target.value })}
            placeholder="e.g. BCA, MCA, B.Tech"
            className={fieldInputCls(errors.courseName)}
          />
        </Field>
      </div>
      <ModalFooter onClose={onClose} onSave={submit} saveLabel={isEdit ? "Update Course" : "Save Course"} />
    </Modal>
  );
}

/* ═══════════════════════════════════════════════
   DELETE CONFIRM
═══════════════════════════════════════════════ */
function ConfirmDelete({ name, onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-96 text-center">
        <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trash2 size={24} className="text-red-500" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Delete</h3>
        <p className="text-gray-500 text-sm mb-6">
          Are you sure you want to delete <strong>"{name}"</strong>? This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={onCancel} className="px-5 py-2 border rounded-lg text-sm font-medium hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={onConfirm} className="px-5 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   SHARED COMPONENTS
═══════════════════════════════════════════════ */
function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[520px] rounded-2xl shadow-xl">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="font-bold text-lg text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ModalFooter({ onClose, onSave, saveLabel }) {
  return (
    <div className="p-6 border-t flex justify-end gap-3">
      <button onClick={onClose} className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-gray-50">
        Cancel
      </button>
      <button onClick={onSave} className="px-6 py-2 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700">
        {saveLabel}
      </button>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-700 mb-1 block">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

const fieldInputCls = (err) =>
  `w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-purple-200 focus:border-purple-400 ${
    err ? "border-red-400" : "border-gray-200"
  }`;