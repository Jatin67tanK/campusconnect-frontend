import React, { useMemo, useState } from "react";
import { Search, Pencil, Trash2, X } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

/* ================= SAMPLE DATA ================= */
const initialNotices = [
  {
    id: "1",
    title: "Mid-Semester Exam Schedule Released",
    content: "Mid-semester exams will begin from October 20th.",
    createdAt: "2023-10-15",
    updatedAt: "2023-10-16",
  },
  {
    id: "2",
    title: "Library Maintenance Hours - Weekend Update",
    content: "Library will be closed this weekend for maintenance.",
    createdAt: "2023-10-10",
    updatedAt: "2023-10-10",
  },
];

/* ================= MAIN COMPONENT ================= */
export default function NoticeManagement() {
  const { open } = useSidebar(); // ✅ FIX: sidebar awareness

  const [notices, setNotices] = useState(initialNotices);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editNotice, setEditNotice] = useState(null);

  /* ================= FILTER ================= */
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return notices.filter((n) =>
      n.title.toLowerCase().includes(q)
    );
  }, [search, notices]);

  /* ================= ADD ================= */
  const addNotice = (data) => {
    setNotices((prev) => [
      {
        id: crypto.randomUUID(),
        ...data,
        createdAt: today(),
        updatedAt: today(),
      },
      ...prev,
    ]);
    setShowAdd(false);
  };

  /* ================= UPDATE ================= */
  const updateNotice = (data) => {
    setNotices((prev) =>
      prev.map((n) =>
        n.id === data.id
          ? { ...n, ...data, updatedAt: today() }
          : n
      )
    );
    setEditNotice(null);
  };

  /* ================= DELETE ================= */
  const deleteNotice = (id) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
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
            <h1 className="text-xl font-bold">Notice Management</h1>
            <p className="text-sm text-gray-500">
              Create and manage official notices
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
                placeholder="Search by notice title..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              onClick={() => setShowAdd(true)}
              className="bg-blue-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              + Add New Notice
            </button>
          </div>
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main
        className={`pt-10 px-8 pb-8 transition-all duration-300
        ${open ? "ml-0" : "ml-0"}`}
      >
        <div className="bg-white rounded-xl border overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4 text-left">NOTICE TITLE</th>
                <th className="text-left">CREATED DATE</th>
                <th className="text-left">LAST UPDATED</th>
                <th className="text-right pr-6">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((n) => (
                <tr key={n.id} className="border-t hover:bg-gray-50">
                  <td className="p-4 font-medium">{n.title}</td>
                  <td>{n.createdAt}</td>
                  <td>{n.updatedAt}</td>
                  <td className="pr-6">
                    <div className="flex justify-end gap-4">
                      <button
                        onClick={() => setEditNotice(n)}
                        className="text-gray-500 hover:text-blue-600"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => deleteNotice(n.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="p-6 text-center text-gray-500"
                  >
                    No notices found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* ================= MODALS ================= */}
      {showAdd && (
        <NoticeModal
          title="Add New Notice"
          onClose={() => setShowAdd(false)}
          onSave={addNotice}
        />
      )}

      {editNotice && (
        <NoticeModal
          title="Edit Notice"
          data={editNotice}
          isEdit
          onClose={() => setEditNotice(null)}
          onSave={updateNotice}
        />
      )}
    </div>
  );
}

/* ================= MODAL ================= */
function NoticeModal({ title, data, onClose, onSave, isEdit }) {
  const [form, setForm] = useState(
    data || { title: "", content: "" }
  );
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Notice title is required";
    if (!form.content.trim())
      e.content = "Notice content is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    onSave({ ...data, ...form });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[700px] rounded-xl shadow-lg">
        <div className="p-6 border-b flex justify-between">
          <div>
            <h2 className="font-bold text-lg">{title}</h2>
            <p className="text-sm text-gray-500">
              {isEdit
                ? "Update notice details"
                : "Create a new notice"}
            </p>
          </div>
          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div>
            <label className="font-medium">Notice Title *</label>
            <input
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                setErrors({ ...errors, title: "" });
              }}
              className={`w-full mt-1 p-2 border rounded-lg ${
                errors.title ? "border-red-400" : ""
              }`}
            />
            {errors.title && (
              <p className="text-red-500 text-xs mt-1">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label className="font-medium">Notice Content *</label>
            <textarea
              rows="5"
              value={form.content}
              onChange={(e) => {
                setForm({ ...form, content: e.target.value });
                setErrors({ ...errors, content: "" });
              }}
              className={`w-full mt-1 p-2 border rounded-lg ${
                errors.content ? "border-red-400" : ""
              }`}
            />
            {errors.content && (
              <p className="text-red-500 text-xs mt-1">
                {errors.content}
              </p>
            )}
          </div>
        </div>

        <div className="p-6 border-t flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg"
          >
            {isEdit ? "Update Notice" : "Publish Notice"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= HELPER ================= */
function today() {
  return new Date().toISOString().slice(0, 10);
}
