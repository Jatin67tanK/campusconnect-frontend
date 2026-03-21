import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  Search, Pencil, Trash2, X,
  Paperclip, ExternalLink, FileText, Image,
  Upload, Link, UploadCloud, ChevronDown,
  ArrowUpDown,
} from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

const DATE_FILTERS = ["All", "Today", "This Week", "This Month"];
const SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Oldest First", value: "oldest" },
  { label: "A → Z",        value: "az"     },
  { label: "Z → A",        value: "za"     },
];

/* ── ATTACHMENT BADGE ── */
const AttachmentBadge = ({ notice }) => {
  if (!notice.attachmentUrl) return null;
  let icon;
  if (notice.attachmentType === "PDF") {
    icon = <FileText size={12} />;
  } else if (notice.attachmentType === "IMAGE") {
    icon = <Image size={12} />;
  } else {
    icon = <ExternalLink size={12} />;
  }
  return (
    <a
      href={notice.attachmentUrl}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600
                 rounded-full text-xs border border-blue-100 hover:bg-blue-100 transition"
    >
      {icon}
      {notice.attachmentName || "Attachment"}
    </a>
  );
};

/* ── MAIN COMPONENT ── */
export default function NoticeManagement() {
  const { open } = useSidebar();

  const [notices,       setNotices]       = useState([]);
  const [search,        setSearch]        = useState("");
  const [dateFilter,    setDateFilter]    = useState("All");
  const [attachFilter,  setAttachFilter]  = useState("All"); // All | With File | No File
  const [sortBy,        setSortBy]        = useState("newest");
  const [showSortMenu,  setShowSortMenu]  = useState(false);
  const [showAdd,       setShowAdd]       = useState(false);
  const [editNotice,    setEditNotice]    = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [previewNotice, setPreviewNotice] = useState(null);

  useEffect(() => { fetchNotices(); }, []);

  // Close sort dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest("#sort-menu")) setShowSortMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await api.get("admin/notices");
      setNotices(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch notices", err);
    } finally {
      setLoading(false);
    }
  };

  /* ── DATE RANGE CHECK ── */
  const isInRange = (dateStr) => {
    if (!dateStr || dateFilter === "All") return true;
    const date  = new Date(dateStr);
    const now   = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (dateFilter === "Today") return date >= today;
    if (dateFilter === "This Week") {
      const w = new Date(today);
      w.setDate(today.getDate() - today.getDay());
      return date >= w;
    }
    if (dateFilter === "This Month") {
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }
    return true;
  };

  /* ── FILTER + SORT ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase();

    let result = notices.filter((n) => {
      const matchSearch =
        n.noticeTitle?.toLowerCase().includes(q) ||
        n.noticeContent?.toLowerCase().includes(q) ||
        n.admin?.username?.toLowerCase().includes(q);

      const matchDate = isInRange(n.createdAt);

      const matchAttach =
        attachFilter === "All"
          ? true
          : attachFilter === "With File"
          ? !!n.attachmentUrl
          : !n.attachmentUrl;

      return matchSearch && matchDate && matchAttach;
    });

    // Sort
    result = [...result].sort((a, b) => {
      if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === "az")     return (a.noticeTitle || "").localeCompare(b.noticeTitle || "");
      if (sortBy === "za")     return (b.noticeTitle || "").localeCompare(a.noticeTitle || "");
      return 0;
    });

    return result;
  }, [notices, search, dateFilter, attachFilter, sortBy]);

  const addNotice = async (data) => {
    try {
      const res = await api.post("admin/notice", data);
      if (res.data.status === "SUCCESS") {
        setShowAdd(false);
        fetchNotices();
      } else {
        alert(res.data.message || "Failed to create notice");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create notice");
    }
  };

  const updateNotice = async (data) => {
    try {
      const res = await api.put(`admin/notice/${data.id}`, data);
      if (res.data.status === "SUCCESS") {
        setEditNotice(null);
        fetchNotices();
      } else {
        alert(res.data.message || "Failed to update notice");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update notice");
    }
  };

  const deleteNotice = async (id) => {
    try {
      await api.delete(`admin/notice/${id}`);
      setDeleteConfirm(null);
      fetchNotices();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete notice");
      setDeleteConfirm(null);
    }
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

  const resetFilters = () => {
    setSearch("");
    setDateFilter("All");
    setAttachFilter("All");
    setSortBy("newest");
  };

  const isFiltered = search || dateFilter !== "All" || attachFilter !== "All" || sortBy !== "newest";

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* ── HEADER ── */}
      <header className={`fixed top-0 z-30 bg-white border-b transition-all duration-300 ${open ? "left-64" : "left-20"} right-0`}>
        <div className="h-16 px-8 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">Notice Management</h1>
            <p className="text-sm text-gray-500">
              {loading ? "Loading..." : `${filtered.length} of ${notices.length} notices`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* SEARCH */}
            <div className="relative w-72 hidden md:block">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, content, posted by..."
                className="w-full h-10 pl-9 pr-4 rounded-xl border text-sm focus:ring-2 focus:ring-blue-300 focus:outline-none"
              />
            </div>
            <button
              onClick={() => setShowAdd(true)}
              className="bg-blue-600 text-white px-5 h-10 rounded-xl font-semibold hover:bg-blue-700 transition text-sm flex-shrink-0"
            >
              + Add Notice
            </button>
          </div>
        </div>
      </header>

      {/* ── FILTER BAR ── */}
      <div className={`fixed top-16 z-20 bg-white border-b transition-all duration-300 ${open ? "left-64" : "left-20"} right-0`}>
        <div className="px-8 py-3 flex flex-wrap items-center gap-3">

          {/* Mobile search */}
          <div className="relative md:hidden w-full">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notices..."
              className="w-full h-9 pl-9 pr-4 rounded-lg border text-xs focus:ring-2 focus:ring-blue-200 focus:outline-none"
            />
          </div>

          {/* DATE FILTER PILLS */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-gray-400 font-medium">Date:</span>
            {DATE_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setDateFilter(f)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition
                  ${dateFilter === f
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-500 border-gray-200 hover:border-blue-400"}`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="w-px h-5 bg-gray-200 hidden sm:block" />

          {/* ATTACHMENT FILTER */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-400 font-medium">Files:</span>
            {["All", "With File", "No File"].map((f) => (
              <button
                key={f}
                onClick={() => setAttachFilter(f)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition
                  ${attachFilter === f
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-500 border-gray-200 hover:border-blue-400"}`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="w-px h-5 bg-gray-200 hidden sm:block" />

          {/* SORT DROPDOWN */}
          <div id="sort-menu" className="relative">
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium text-gray-600 bg-white hover:border-blue-400 transition"
            >
              <ArrowUpDown size={13} />
              {SORT_OPTIONS.find((s) => s.value === sortBy)?.label}
              <ChevronDown size={12} className={`transition-transform ${showSortMenu ? "rotate-180" : ""}`} />
            </button>
            {showSortMenu && (
              <div className="absolute top-full left-0 mt-1 w-40 bg-white border rounded-xl shadow-lg z-30 overflow-hidden">
                {SORT_OPTIONS.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => { setSortBy(s.value); setShowSortMenu(false); }}
                    className={`w-full text-left px-4 py-2.5 text-xs transition hover:bg-gray-50
                      ${sortBy === s.value ? "text-blue-600 font-semibold bg-blue-50" : "text-gray-600"}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RESET */}
          {isFiltered && (
            <button
              onClick={resetFilters}
              className="px-3 py-1 rounded-full text-xs font-medium text-red-500 border border-red-200 hover:bg-red-50 transition flex items-center gap-1"
            >
              <X size={11} /> Reset
            </button>
          )}
        </div>
      </div>

      {/* ── TABLE ── */}
      <main className="pt-32 px-8 pb-8">
        <div className="bg-white rounded-xl border overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-4 text-left">Notice Title</th>
                <th className="px-4 py-4 text-left">Content Preview</th>
                <th className="px-4 py-4 text-left">Attachment</th>
                <th className="px-4 py-4 text-left">Posted By</th>
                <th className="px-4 py-4 text-left">Date</th>
                <th className="px-4 py-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400">Loading...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <p className="text-gray-400 font-medium">No notices found</p>
                    {isFiltered && (
                      <button onClick={resetFilters} className="text-blue-500 text-xs mt-1 hover:underline">
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filtered.map((n) => (
                  <tr key={n.noticeId} className="border-t hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 font-medium text-gray-900 max-w-[180px]">
                      <button
                        onClick={() => setPreviewNotice(n)}
                        className="text-left hover:text-blue-600 hover:underline transition-colors line-clamp-2"
                      >
                        {n.noticeTitle}
                      </button>
                    </td>
                    <td className="px-4 py-4 text-gray-500 max-w-[220px]">
                      <span className="line-clamp-2 text-xs leading-relaxed">{n.noticeContent}</span>
                    </td>
                    <td className="px-4 py-4">
                      <AttachmentBadge notice={n} />
                    </td>
                    <td className="px-4 py-4 text-gray-500 text-xs">{n.admin?.username || "—"}</td>
                    <td className="px-4 py-4 text-gray-400 text-xs">{formatDate(n.createdAt)}</td>
                    <td className="px-4 py-4 pr-6">
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => setPreviewNotice(n)}
                          className="text-gray-400 hover:text-blue-600 transition-colors text-base"
                          title="Preview"
                        >
                          👁
                        </button>
                        <button
                          onClick={() => setEditNotice(n)}
                          className="text-gray-400 hover:text-blue-600 transition-colors"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(n)}
                          className="text-gray-400 hover:text-red-600 transition-colors"
                          title="Delete"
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

      {/* PREVIEW MODAL */}
      {previewNotice && (
        <PreviewModal notice={previewNotice} onClose={() => setPreviewNotice(null)} />
      )}

      {/* DELETE CONFIRM */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm text-center">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={22} className="text-red-500" />
            </div>
            <h3 className="text-lg font-bold mb-2">Delete Notice?</h3>
            <p className="text-sm text-gray-500 mb-6">
              "<span className="font-medium">{deleteConfirm.noticeTitle}</span>" will be permanently deleted.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setDeleteConfirm(null)} className="px-5 py-2 border rounded-lg text-sm hover:bg-gray-50">Cancel</button>
              <button onClick={() => deleteNotice(deleteConfirm.noticeId)} className="px-5 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}

      {showAdd && <NoticeModal title="Add New Notice" onClose={() => setShowAdd(false)} onSave={addNotice} />}

      {editNotice && (
        <NoticeModal
          title="Edit Notice"
          isEdit
          data={{
            id:             editNotice.noticeId,
            noticeTitle:    editNotice.noticeTitle,
            noticeContent:  editNotice.noticeContent,
            attachmentUrl:  editNotice.attachmentUrl  || "",
            attachmentType: editNotice.attachmentType || "PDF",
            attachmentName: editNotice.attachmentName || "",
          }}
          onClose={() => setEditNotice(null)}
          onSave={updateNotice}
        />
      )}
    </div>
  );
}

/* ── PREVIEW MODAL ── */
function PreviewModal({ notice, onClose }) {
  const isImage = notice.attachmentType === "IMAGE";
  const isPDF   = notice.attachmentType === "PDF";
  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl max-h-[90vh] flex flex-col">
        <div className="p-6 border-b flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-lg text-gray-900 leading-snug">{notice.noticeTitle}</h2>
            <p className="text-xs text-gray-400 mt-1">
              Posted by <span className="font-medium text-gray-600">{notice.admin?.username || "Admin"}</span>
              {notice.createdAt && <> &nbsp;·&nbsp; {formatDate(notice.createdAt)}</>}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 flex-shrink-0 mt-0.5"><X size={20} /></button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{notice.noticeContent}</p>

          {notice.attachmentUrl && (
            <div className="border rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-gray-50 border-b flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Paperclip size={14} />
                  {notice.attachmentName || "Attachment"}
                </div>
                <a href={notice.attachmentUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                  Open <ExternalLink size={11} />
                </a>
              </div>
              {isImage && (
                <img src={notice.attachmentUrl} alt={notice.attachmentName || "Attachment"} className="w-full max-h-72 object-contain bg-gray-50" onError={(e) => { e.target.style.display = "none"; }} />
              )}
              {isPDF && (
                <iframe src={notice.attachmentUrl} title={notice.attachmentName || "PDF"} className="w-full h-64 border-0" />
              )}
              {!isImage && !isPDF && (
                <div className="px-4 py-3 text-sm text-gray-500">
                  <a href={notice.attachmentUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline break-all">{notice.attachmentUrl}</a>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t flex justify-end">
          <button onClick={onClose} className="px-5 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200 font-medium">Close</button>
        </div>
      </div>
    </div>
  );
}

/* ── NOTICE MODAL (Add / Edit) ── */
function NoticeModal({ title, data, onClose, onSave, isEdit }) {
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    id:             data?.id             || null,
    noticeTitle:    data?.noticeTitle    || "",
    noticeContent:  data?.noticeContent  || "",
    attachmentUrl:  data?.attachmentUrl  || "",
    attachmentType: data?.attachmentType || "PDF",
    attachmentName: data?.attachmentName || "",
  });

  const [errors,        setErrors]        = useState({});
  const [hasAttachment, setHasAttachment] = useState(isEdit ? !!data?.attachmentUrl : false);
  const [attachMode,    setAttachMode]    = useState("file");
  const [uploading,     setUploading]     = useState(false);
  const [uploadedFile,  setUploadedFile]  = useState(
    isEdit && data?.attachmentUrl
      ? { name: data.attachmentName || "Existing file", url: data.attachmentUrl }
      : null
  );

  const set = (key, val) => {
    setForm((p) => ({ ...p, [key]: val }));
    setErrors((p) => ({ ...p, [key]: "" }));
  };

  const removeFile = () => {
    setUploadedFile(null);
    setForm((p) => ({ ...p, attachmentUrl: "", attachmentType: "PDF", attachmentName: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/jpg", "image/gif", "image/webp"];
    if (!allowed.includes(file.type)) {
      setErrors((p) => ({ ...p, attachmentUrl: "Only PDF and image files are allowed" }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((p) => ({ ...p, attachmentUrl: "File must be less than 10MB" }));
      return;
    }

    try {
      setUploading(true);
      setErrors((p) => ({ ...p, attachmentUrl: "" }));

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("http://localhost:8080/admin/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        body: formData,
      });

      const result = await res.json();

      if (result.status === "SUCCESS") {
        setUploadedFile({ name: file.name, url: result.url });
        setForm((p) => ({
          ...p,
          attachmentUrl:  result.url,
          attachmentType: result.attachmentType,
          attachmentName: file.name,
        }));
      } else {
        setErrors((p) => ({ ...p, attachmentUrl: result.message || "Upload failed" }));
      }
    } catch (err) {
      setErrors((p) => ({ ...p, attachmentUrl: "Upload failed. Check server connection." }));
    } finally {
      setUploading(false);
    }
  };

  const validate = () => {
    const e = {};
    if (!form.noticeTitle?.trim())   e.noticeTitle   = "Title is required";
    if (!form.noticeContent?.trim()) e.noticeContent = "Content is required";
    if (hasAttachment) {
      if (attachMode === "url" && !form.attachmentUrl?.trim()) e.attachmentUrl = "Please enter a URL";
      if (attachMode === "file" && !uploadedFile) e.attachmentUrl = "Please select a file to upload";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    onSave({
      ...form,
      attachmentUrl:  hasAttachment ? form.attachmentUrl  : null,
      attachmentType: hasAttachment ? form.attachmentType : null,
      attachmentName: hasAttachment ? form.attachmentName : null,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-xl max-h-[92vh] flex flex-col">

        <div className="p-6 border-b flex justify-between items-start">
          <div>
            <h2 className="font-bold text-lg">{title}</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {isEdit ? "Update the notice details below" : "Fill in details to publish a new notice"}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1 text-sm">

          {/* Title */}
          <div>
            <label className="font-medium text-gray-700 block mb-1">Notice Title *</label>
            <input
              value={form.noticeTitle}
              onChange={(e) => set("noticeTitle", e.target.value)}
              placeholder="e.g. End Semester Examination Schedule"
              className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-200 focus:outline-none ${errors.noticeTitle ? "border-red-400" : "border-gray-200"}`}
            />
            {errors.noticeTitle && <p className="text-red-500 text-xs mt-1">{errors.noticeTitle}</p>}
          </div>

          {/* Content */}
          <div>
            <label className="font-medium text-gray-700 block mb-1">Notice Content *</label>
            <textarea
              rows={5}
              value={form.noticeContent}
              onChange={(e) => set("noticeContent", e.target.value)}
              placeholder="Write the full notice content here..."
              className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-200 focus:outline-none resize-none ${errors.noticeContent ? "border-red-400" : "border-gray-200"}`}
            />
            {errors.noticeContent && <p className="text-red-500 text-xs mt-1">{errors.noticeContent}</p>}
          </div>

          {/* Attachment */}
          <div className="border rounded-xl p-4 bg-gray-50">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Paperclip size={15} className="text-gray-500" />
                <span className="font-medium text-gray-700">Attachment</span>
                {isEdit && data?.attachmentUrl && (
                  <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">Currently attached</span>
                )}
              </div>
              <div
                onClick={() => { setHasAttachment(!hasAttachment); if (hasAttachment) removeFile(); }}
                className={`relative w-10 h-5 rounded-full cursor-pointer transition-colors ${hasAttachment ? "bg-blue-600" : "bg-gray-300"}`}
              >
                <span className={`absolute top-0.5 h-4 w-4 bg-white rounded-full shadow transition-all ${hasAttachment ? "left-5" : "left-0.5"}`} />
              </div>
            </div>

            {hasAttachment && (
              <div className="space-y-3">

                {/* Mode switcher */}
                <div className="flex gap-1 p-1 bg-white border rounded-lg w-fit">
                  <button
                    type="button"
                    onClick={() => { setAttachMode("file"); removeFile(); }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${attachMode === "file" ? "bg-blue-600 text-white shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                  >
                    <UploadCloud size={13} /> Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAttachMode("url"); removeFile(); }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${attachMode === "url" ? "bg-blue-600 text-white shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                  >
                    <Link size={13} /> Paste URL
                  </button>
                </div>

                {/* FILE UPLOAD */}
                {attachMode === "file" && (
                  <div>
                    <input ref={fileInputRef} type="file" accept=".pdf,image/*" onChange={handleFileChange} className="hidden" />
                    {uploadedFile ? (
                      <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
                        <div className="flex items-center gap-2 min-w-0">
                          {form.attachmentType === "PDF"
                            ? <FileText size={18} className="text-red-500 flex-shrink-0" />
                            : <Image size={18} className="text-blue-500 flex-shrink-0" />
                          }
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-gray-700 truncate">{uploadedFile.name}</p>
                            <p className="text-xs text-green-600">✓ Uploaded successfully</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                          <button type="button" onClick={() => fileInputRef.current?.click()} className="text-xs text-blue-600 hover:underline">Change</button>
                          <button type="button" onClick={removeFile} className="text-gray-400 hover:text-red-500"><X size={14} /></button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="w-full border-2 border-dashed border-gray-200 rounded-xl p-6 hover:border-blue-400 hover:bg-blue-50 transition-all flex flex-col items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {uploading ? (
                          <>
                            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                            <span className="text-xs text-blue-600 font-medium">Uploading...</span>
                          </>
                        ) : (
                          <>
                            <Upload size={22} className="text-gray-400" />
                            <div className="text-center">
                              <p className="text-xs font-medium text-gray-600">Click to upload PDF or Image</p>
                              <p className="text-xs text-gray-400 mt-0.5">PDF, JPG, PNG, GIF, WEBP · Max 10MB</p>
                            </div>
                          </>
                        )}
                      </button>
                    )}
                    {errors.attachmentUrl && <p className="text-red-500 text-xs mt-1">{errors.attachmentUrl}</p>}
                  </div>
                )}

                {/* URL MODE */}
                {attachMode === "url" && (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      {["PDF", "IMAGE", "LINK"].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => set("attachmentType", t)}
                          className={`px-3 py-1 rounded-full text-xs font-medium border transition ${form.attachmentType === t ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"}`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <div>
                      <input
                        value={form.attachmentUrl}
                        onChange={(e) => set("attachmentUrl", e.target.value)}
                        placeholder={
                          form.attachmentType === "PDF" ? "https://example.com/document.pdf" :
                          form.attachmentType === "IMAGE" ? "https://example.com/image.jpg" :
                          "https://example.com/resource"
                        }
                        className={`w-full p-2.5 border rounded-lg text-xs focus:ring-2 focus:ring-blue-200 focus:outline-none ${errors.attachmentUrl ? "border-red-400" : "border-gray-200"}`}
                      />
                      {errors.attachmentUrl && <p className="text-red-500 text-xs mt-1">{errors.attachmentUrl}</p>}
                    </div>
                    <input
                      value={form.attachmentName}
                      onChange={(e) => set("attachmentName", e.target.value)}
                      placeholder='Display name (e.g. "Exam Schedule.pdf")'
                      className="w-full p-2.5 border border-gray-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-200 focus:outline-none"
                    />
                  </div>
                )}

              </div>
            )}
          </div>

          {!isEdit && (
            <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-700 border border-blue-100">
              ℹ️ This notice will be visible to all students immediately after publishing.
            </div>
          )}
        </div>

        <div className="p-5 border-t flex justify-end gap-3">
          <button onClick={onClose} className="px-5 py-2 border rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button
            onClick={submit}
            disabled={uploading}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 font-semibold disabled:opacity-50"
          >
            {isEdit ? "Update Notice" : "Publish Notice"}
          </button>
        </div>
      </div>
    </div>
  );
}