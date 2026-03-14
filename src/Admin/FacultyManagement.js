import React, { useMemo, useState, useEffect } from "react";
import { Search, Pencil } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function FacultyManagement() {
  const { open } = useSidebar();

  const [faculty, setFaculty]                   = useState([]);
  const [departments, setDepartments]           = useState([]);
  const [classes, setClasses]                   = useState([]);
  const [search, setSearch]                     = useState("");
  const [showAdd, setShowAdd]                   = useState(false);
  const [editFaculty, setEditFaculty]           = useState(null);
  const [loading, setLoading]                   = useState(true);
  const [createdCredentials, setCreatedCredentials] = useState(null);

  useEffect(() => {
    fetchFaculty();
    fetchDepartments();
    fetchClasses();
  }, []);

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

  const fetchDepartments = async () => {
    try {
      const res = await api.get("admin/departments");
      setDepartments(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch departments", err);
    }
  };

  const fetchClasses = async () => {
    try {
      const res = await api.get("admin/classes");
      setClasses(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch classes", err);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return faculty.filter(
      (f) =>
        String(f.facultyId).includes(q) ||
        f.facultyName?.toLowerCase().includes(q)
    );
  }, [search, faculty]);

  const addFaculty = async (dto) => {
    try {
      const res = await api.post("admin/create-faculty", dto);
      if (res.data.status === "SUCCESS") {
        setCreatedCredentials(res.data.data);
        setShowAdd(false);
        fetchFaculty();
      } else {
        alert(res.data.message || "Failed to create faculty");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create faculty");
    }
  };

  const updateFaculty = async (dto) => {
    try {
      const res = await api.put(`admin/faculty/${dto.facultyId}`, dto);
      if (res.data.status === "SUCCESS") {
        setEditFaculty(null);
        fetchFaculty();
      } else {
        alert(res.data.message || "Failed to update faculty");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update faculty");
    }
  };

  const toggleStatus = async (f) => {
    try {
      await api.put(`admin/faculty/${f.facultyId}/toggle-status`);
      fetchFaculty();
    } catch (err) {
      console.error("Failed to toggle status", err);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 overflow-x-hidden">

      <header className={`fixed top-0 z-30 bg-white border-b transition-all duration-300 ${open ? "left-64" : "left-20"} right-0`}>
        <div className="h-16 px-8 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Faculty Management</h1>
            <p className="text-sm text-gray-500">Manage faculty login credentials and account status</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden lg:block w-72">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Faculty ID or Name"
                className="w-full h-10 pl-10 pr-4 rounded-xl border text-sm"
              />
            </div>
            <button onClick={() => setShowAdd(true)} className="bg-violet-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-violet-700">
              + Add New Faculty
            </button>
          </div>
        </div>
      </header>

      <main className="pt-20 px-8 pb-6">
        <div className="bg-white rounded-2xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4 text-left">FACULTY ID</th>
                <th className="p-4 text-left">FACULTY NAME</th>
                <th className="p-4 text-left">DEPARTMENT</th>
                <th className="p-4 text-left">ASSIGNED CLASSES</th>
                <th className="p-4 text-left">USERNAME</th>
                <th className="p-4 text-left">STATUS</th>
                <th className="p-4 text-left">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="p-6 text-center text-gray-500">No faculty found</td></tr>
              ) : (
                filtered.map((f) => (
                  <tr key={f.facultyId} className="border-t hover:bg-gray-50">
                    <td className="p-4 font-medium">{f.facultyId}</td>
                    <td className="p-4">{f.facultyName}</td>
                    <td className="p-4">{f.department}</td>
                    <td className="p-4 text-xs text-gray-500">
                      {f.assignedClasses?.length > 0
                        ? f.assignedClasses.map((c) =>
                            `${c.course?.courseName} S${c.semester}${c.section}`
                          ).join(", ")
                        : "—"}
                    </td>
                    <td className="p-4">{f.user?.username}</td>
                    <td className="p-4">
                      <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                        f.user?.active !== false ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                      }`}>
                        {f.user?.active !== false ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-4">
                        <button onClick={() => setEditFaculty(f)} className="text-gray-500 hover:text-violet-600">
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => toggleStatus(f)}
                          className={`relative w-11 h-6 rounded-full transition-colors ${f.user?.active !== false ? "bg-green-500" : "bg-gray-300"}`}
                        >
                          <span className={`absolute top-0.5 h-5 w-5 bg-white rounded-full transition-all ${f.user?.active !== false ? "left-5" : "left-1"}`} />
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

      {createdCredentials && (
        <CredentialsModal data={createdCredentials} onClose={() => setCreatedCredentials(null)} />
      )}

      {showAdd && (
        <FacultyModal
          title="Add New Faculty"
          departments={departments}
          classes={classes}
          onClose={() => setShowAdd(false)}
          onSave={addFaculty}
        />
      )}

      {editFaculty && (
        <FacultyModal
          title="Edit Faculty"
          data={editFaculty}
          departments={departments}
          classes={classes}
          isEdit
          onClose={() => setEditFaculty(null)}
          onSave={updateFaculty}
        />
      )}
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
          <h2 className="text-lg font-bold text-gray-900">Faculty Created Successfully</h2>
          <p className="text-sm text-gray-500 mt-1">Save these credentials — password won't be shown again</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
          {Object.entries(data).map(([key, value]) => (
            <div key={key} className="flex justify-between">
              <span className="text-gray-500 capitalize">{key}:</span>
              <span className="font-semibold text-gray-800">
                {Array.isArray(value) ? value.join(", ") : String(value)}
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

/* ================= FACULTY MODAL ================= */
function FacultyModal({ title, data, departments, classes, onClose, onSave, isEdit }) {

  const [form, setForm] = useState({
    facultyId:   data?.facultyId  || null,
    facultyName: data?.facultyName || "",
    department:  data?.department  || "",
    email:       data?.user?.email || "",
    phone:       data?.phone       || "",
    classIds:    data?.assignedClasses?.map((c) => c.classId) || [],
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.facultyName.trim()) e.facultyName = "Faculty name is required";
    if (!form.department)         e.department  = "Department is required";
    if (!form.email)              e.email       = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
                                  e.email       = "Enter a valid email";
    if (!form.phone)              e.phone       = "Phone is required";
    else if (!/^\d{10}$/.test(form.phone))
                                  e.phone       = "Phone must be 10 digits";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Multi-select class toggle ──────────────────────────────────────────
  const toggleClass = (classId) => {
    setForm((prev) => ({
      ...prev,
      classIds: prev.classIds.includes(classId)
        ? prev.classIds.filter((id) => id !== classId)
        : [...prev.classIds, classId],
    }));
  };

  const submit = () => {
    if (!validate()) return;
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[720px] rounded-xl shadow-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex justify-between">
          <h2 className="font-bold text-lg">{title}</h2>
          <button onClick={onClose}>✕</button>
        </div>

        <div className="p-6 grid grid-cols-2 gap-4 text-sm">

          <Field label="Faculty Name *" error={errors.facultyName}>
            <input
              value={form.facultyName}
              onChange={(e) => setForm({ ...form, facultyName: e.target.value })}
              className={`w-full mt-1 p-2 border rounded-lg ${errors.facultyName ? "border-red-400" : ""}`}
            />
          </Field>

          <Field label="Username" error={null}>
            <input
              disabled
              value={isEdit ? (data?.user?.username || "—") : "Auto-generated"}
              className="w-full mt-1 p-2 border rounded-lg bg-gray-100 text-gray-400"
            />
          </Field>

          <Field label="Email *" error={errors.email}>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={`w-full mt-1 p-2 border rounded-lg ${errors.email ? "border-red-400" : ""}`}
            />
          </Field>

          <Field label="Phone Number *" error={errors.phone}>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              className={`w-full mt-1 p-2 border rounded-lg ${errors.phone ? "border-red-400" : ""}`}
            />
          </Field>

          <Field label="Department *" error={errors.department}>
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className={`w-full mt-1 p-2 border rounded-lg ${errors.department ? "border-red-400" : ""}`}
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d.departmentId} value={d.departmentName}>{d.departmentName}</option>
              ))}
            </select>
          </Field>

        </div>

        {/* ── ASSIGN CLASSES ─────────────────────────────────────────── */}
        <div className="px-6 pb-4">
          <label className="text-sm font-medium text-gray-700 block mb-2">
            Assign Classes <span className="text-gray-400 font-normal">(select one or more)</span>
          </label>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border rounded-lg p-3">
            {classes.length === 0 ? (
              <p className="text-sm text-gray-400">No classes available</p>
            ) : (
              classes.map((c) => {
                const checked = form.classIds.includes(c.classId);
                return (
                  <label
                    key={c.classId}
                    className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer border text-sm transition
                      ${checked ? "bg-violet-50 border-violet-400 text-violet-700" : "border-gray-200 text-gray-600"}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleClass(c.classId)}
                      className="accent-violet-600"
                    />
                    {c.course?.courseName} — Sem {c.semester} — Sec {c.section}
                  </label>
                );
              })
            )}
          </div>
        </div>

        {!isEdit && (
          <div className="px-6 pb-4">
            <div className="bg-violet-50 rounded-xl p-3 text-xs text-violet-700">
              ℹ️ Username and password will be auto-generated by the system.
            </div>
          </div>
        )}

        <div className="p-6 border-t flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 border rounded-lg">Cancel</button>
          <button onClick={submit} className="px-5 py-2 bg-violet-600 text-white rounded-lg font-semibold hover:bg-violet-700">
            {isEdit ? "Update Faculty" : "Save Faculty"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="font-medium text-sm text-gray-700 block mb-0.5">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}