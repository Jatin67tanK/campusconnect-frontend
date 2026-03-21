import React, { useState, useEffect } from "react";
import { Search, Plus, Pencil, Trash2, Users } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import * as API from "../api/adminApi";

export default function ClassManagement() {
  const { open } = useSidebar();

  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  const [classModal, setClassModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    fetchClasses();
    fetchCourses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const res = await API.getClasses();
      setClasses(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch classes", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await API.getCourses();
      setCourses(res.data.data || []);
    } catch (err) {
      setCourses([]);
    }
  };

  const saveClass = async (data) => {
    try {
      if (data.classId) {
        await API.updateClass(data.classId, data);
      } else {
        await API.createClass(data);
      }
      setClassModal(null);
      fetchClasses();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save class");
    }
  };

  const deleteClass = async (id) => {
    try {
      await API.deleteClass(id);
      setDeleteConfirm(null);
      fetchClasses();
    } catch (err) {
      alert(err.response?.data?.message || "Cannot delete class");
      setDeleteConfirm(null);
    }
  };

  const filtered = classes.filter((cls) => {
    const matchSearch =
      cls.course?.courseName?.toLowerCase().includes(search.toLowerCase()) ||
      String(cls.semester).includes(search) ||
      cls.section?.toLowerCase().includes(search.toLowerCase());

    const matchCourse =
      courseFilter === "All" || cls.course?.courseId === Number(courseFilter);

    return matchSearch && matchCourse;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <header
        className={`fixed top-0 z-30 bg-white border-b transition-all duration-300 ${
          open ? "left-64" : "left-20"
        } right-0`}
      >
        <div className="h-16 px-8 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Class Management</h1>
            <p className="text-sm text-gray-500">
              {loading ? "Loading..." : `${filtered.length} of ${classes.length} classes`}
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
                placeholder="Search course, semester, section..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-purple-200"
              />
            </div>
            <button
              onClick={() => setClassModal("add")}
              className="bg-purple-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-purple-700 flex items-center gap-2"
            >
              <Plus size={16} /> Add Class
            </button>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className={`pt-20 px-8 pb-6 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        {/* FILTERS */}
        <div className="flex gap-3 mb-5 items-center">
          <span className="text-xs text-gray-500 font-medium">Filter by Course:</span>
          <div className="flex gap-2 flex-wrap">
            <FilterButton
              active={courseFilter === "All"}
              onClick={() => setCourseFilter("All")}
              label="All"
            />
            {courses.map((c) => (
              <FilterButton
                key={c.courseId}
                active={courseFilter === String(c.courseId)}
                onClick={() => setCourseFilter(String(c.courseId))}
                label={c.courseName}
              />
            ))}
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-4 text-left">Class ID</th>
                <th className="px-4 py-4 text-left">Course</th>
                <th className="px-4 py-4 text-left">Department</th>
                <th className="px-4 py-4 text-center">Semester</th>
                <th className="px-4 py-4 text-center">Section</th>
                <th className="px-4 py-4 text-center">Max Capacity</th>
                <th className="px-4 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    <Users size={32} className="mx-auto mb-2 opacity-30" />
                    No classes found
                  </td>
                </tr>
              ) : (
                filtered.map((cls) => (
                  <tr key={cls.classId} className="border-t hover:bg-gray-50 transition">
                    <td className="px-4 py-4 font-medium text-gray-700">{cls.classId}</td>
                    <td className="px-4 py-4 font-semibold text-gray-900">
                      {cls.course?.courseName}
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {cls.course?.department?.departmentName}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                        Sem {cls.semester}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center font-medium">{cls.section}</td>
                    <td className="px-4 py-4 text-center text-gray-600">{cls.maxCapacity}</td>
                    <td className="px-4 py-4">
                      <div className="flex justify-center gap-3">
                        <button
                          onClick={() => setClassModal(cls)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() =>
                            setDeleteConfirm({
                              id: cls.classId,
                              name: `${cls.course?.courseName} Sem ${cls.semester} ${cls.section}`,
                            })
                          }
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
      </main>

      {/* MODALS */}
      {classModal && (
        <ClassModal
          data={classModal === "add" ? null : classModal}
          courses={courses}
          onClose={() => setClassModal(null)}
          onSave={saveClass}
        />
      )}

      {deleteConfirm && (
        <ConfirmDelete
          name={deleteConfirm.name}
          onCancel={() => setDeleteConfirm(null)}
          onConfirm={() => deleteClass(deleteConfirm.id)}
        />
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// CLASS MODAL
// ══════════════════════════════════════════════════════════════════════
function ClassModal({ data, courses, onClose, onSave }) {
  const isEdit = !!data;
  const [form, setForm] = useState({
    classId: data?.classId || null,
    courseId: data?.course?.courseId || "",
    semester: data?.semester || "",
    section: data?.section || "A",
    maxCapacity: data?.maxCapacity || 60,
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.courseId) e.courseId = "Course is required";
    if (!form.semester) e.semester = "Semester is required";
    if (!form.section.trim()) e.section = "Section is required";
    if (form.maxCapacity < 1) e.maxCapacity = "Capacity must be at least 1";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    onSave({
      ...form,
      courseId: Number(form.courseId),
      semester: Number(form.semester),
      maxCapacity: Number(form.maxCapacity),
    });
  };

  return (
    <Modal title={isEdit ? "Edit Class" : "Add New Class"} onClose={onClose}>
      <div className="p-6 space-y-4">
        <Field label="Course *" error={errors.courseId}>
          <select
            value={form.courseId}
            onChange={(e) => setForm({ ...form, courseId: e.target.value })}
            className={inputClass(errors.courseId)}
            disabled={isEdit}
          >
            <option value="">Select Course</option>
            {courses.map((c) => (
              <option key={c.courseId} value={c.courseId}>
                {c.courseName} - {c.department?.departmentName}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Semester *" error={errors.semester}>
            <select
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              className={inputClass(errors.semester)}
            >
              <option value="">Select</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Section *" error={errors.section}>
            <input
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase() })}
              placeholder="A"
              maxLength="1"
              className={inputClass(errors.section)}
            />
          </Field>
        </div>

        <Field label="Max Capacity *" error={errors.maxCapacity}>
          <input
            type="number"
            value={form.maxCapacity}
            onChange={(e) => setForm({ ...form, maxCapacity: Number(e.target.value) })}
            placeholder="60"
            className={inputClass(errors.maxCapacity)}
            min="1"
          />
        </Field>
      </div>
      <ModalFooter onClose={onClose} onSave={submit} saveLabel={isEdit ? "Update" : "Create"} />
    </Modal>
  );
}

// ══════════════════════════════════════════════════════════════════════
// SHARED COMPONENTS
// ══════════════════════════════════════════════════════════════════════
function FilterButton({ active, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
        active
          ? "bg-purple-600 text-white border-purple-600"
          : "bg-white text-gray-600 border-gray-200 hover:border-purple-400"
      }`}
    >
      {label}
    </button>
  );
}

function ConfirmDelete({ name, onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-[440px] text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trash2 size={28} className="text-red-500" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Class?</h3>
        <p className="text-gray-600 text-sm mb-6">
          Are you sure you want to delete <strong>"{name}"</strong>?
          <br />
          This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onCancel}
            className="px-6 py-2.5 border border-gray-300 rounded-xl text-sm font-medium hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-2.5 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white w-[540px] rounded-2xl shadow-xl">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="font-bold text-lg text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ModalFooter({ onClose, onSave, saveLabel }) {
  return (
    <div className="p-6 border-t flex justify-end gap-3">
      <button
        onClick={onClose}
        className="px-5 py-2.5 border border-gray-300 rounded-xl text-sm font-medium hover:bg-gray-50"
      >
        Cancel
      </button>
      <button
        onClick={onSave}
        className="px-6 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700"
      >
        {saveLabel}
      </button>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-700 mb-2 block">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

const inputClass = (error) =>
  `w-full px-3 py-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-200 focus:border-purple-400 ${
    error ? "border-red-400" : "border-gray-300"
  }`;