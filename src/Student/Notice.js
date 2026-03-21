import { useState, useEffect, useMemo } from "react";
import {
  ChevronDown, Search,
  Paperclip, ExternalLink, FileText, Image, X,
} from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

const FILTERS = ["All", "Today", "This Week", "This Month"];

export default function StudentNotices() {
  const { open } = useSidebar();
  const [activeId,      setActiveId]      = useState(null);
  const [notices,       setNotices]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [search,        setSearch]        = useState("");
  const [activeFilter,  setActiveFilter]  = useState("All");
  const [previewNotice, setPreviewNotice] = useState(null);

  useEffect(() => { fetchNotices(); }, []);

  // Inside your StudentNotices component
const fetchNotices = async () => {
  try {
    setLoading(true);
    
    // 1. Determine the user role (Example from localStorage)
    const userRole = localStorage.getItem("role")?.toLowerCase(); // e.g., 'student' or 'hod'
    
    // 2. Define the dynamic path
    // Default to 'student' if role is missing to prevent crashes
    const endpoint = userRole === "HOD" ? "hod/notices" : "student/notices";
    
    const res = await api.get(endpoint);
    const data = res.data.data || [];
    
    setNotices(data);
    if (data.length > 0) setActiveId(data[0].noticeId);
  } catch (err) {
    console.error("Failed to fetch notices", err);
  } finally {
    setLoading(false);
  }
};
  const toggle = (id) => setActiveId(activeId === id ? null : id);

  const isInRange = (dateStr) => {
    if (!dateStr || activeFilter === "All") return true;
    const date  = new Date(dateStr);
    const now   = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (activeFilter === "Today") return date >= today;
    if (activeFilter === "This Week") {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      return date >= weekStart;
    }
    if (activeFilter === "This Month") {
      return (
        date.getMonth()    === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    }
    return true;
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return notices
      .filter((n) =>
        isInRange(n.createdAt) &&
        (n.noticeTitle?.toLowerCase().includes(q) ||
          n.noticeContent?.toLowerCase().includes(q))
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [notices, search, activeFilter]);

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString("en-IN", {
          day: "numeric", month: "short", year: "numeric",
        })
      : null;

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* HEADER */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30
          ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-8 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Notices</h1>
          <div className="relative w-72 hidden md:block">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notices..."
              className="w-full h-10 pl-9 pr-4 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main
        className={`pt-24 px-6 pb-14 transition-all duration-300
          ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="w-full max-w-[900px]">

          {/* TITLE + FILTERS */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Notices
              {!loading && (
                <span className="ml-2 text-sm font-normal text-gray-400">
                  ({filtered.length} {filtered.length === 1 ? "notice" : "notices"})
                </span>
              )}
            </h2>
            <div className="flex gap-2 flex-wrap">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition
                    ${activeFilter === f
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-white border text-gray-500 hover:border-blue-400 hover:text-blue-600"
                    }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* MOBILE SEARCH */}
          <div className="relative mb-4 md:hidden">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notices..."
              className="w-full h-10 pl-9 pr-4 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>

          {/* NOTICES LIST */}
          {loading ? (
            <p className="text-center text-gray-400 py-10">Loading notices...</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-14 text-gray-400">
              <p className="text-lg font-medium">No notices found</p>
              <p className="text-sm mt-1">
                {search
                  ? `No results for "${search}"`
                  : `Nothing for "${activeFilter}"`}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((n) => {
                const isOpen = activeId === n.noticeId;
                return (
                  <div
                    key={n.noticeId}
                    className="bg-white border rounded-xl overflow-hidden shadow-sm"
                  >

                    {/* ACCORDION HEADER */}
                    <button
                      onClick={() => toggle(n.noticeId)}
                      className="w-full flex items-start justify-between px-6 py-4 text-left gap-4"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 leading-snug">
                          {n.noticeTitle}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 mt-1">
                          <p className="text-xs text-blue-600">
                            {formatDate(n.createdAt)
                              ? `Posted on ${formatDate(n.createdAt)}`
                              : `By ${n.admin?.username || "Admin"}`}
                          </p>

                          {/* Attachment pill — visible even when collapsed */}
                          {n.attachmentUrl && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-xs border border-blue-100">
                              {n.attachmentType === "PDF" ? (
                                <FileText size={10} />
                              ) : n.attachmentType === "IMAGE" ? (
                                <Image size={10} />
                              ) : (
                                <ExternalLink size={10} />
                              )}
                              {n.attachmentName || "Attachment"}
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronDown
                        size={18}
                        className={`text-gray-400 flex-shrink-0 mt-1 transition-transform duration-200
                          ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    {/* ACCORDION CONTENT */}
                    {isOpen && (
                      <div className="px-6 pb-5 border-t pt-4 space-y-4">

                        {/* Notice text */}
                        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                          {n.noticeContent}
                        </p>

                        {/* Attachment — only show View button, NO inline preview */}
                        {n.attachmentUrl && (
                          <div className="flex items-center justify-between p-3 bg-gray-50 border rounded-xl">
                            <div className="flex items-center gap-2 min-w-0">
                              {n.attachmentType === "PDF" ? (
                                <FileText size={18} className="text-red-500 flex-shrink-0" />
                              ) : n.attachmentType === "IMAGE" ? (
                                <Image size={18} className="text-blue-500 flex-shrink-0" />
                              ) : (
                                <ExternalLink size={18} className="text-gray-500 flex-shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-gray-700 truncate">
                                  {n.attachmentName || "Attachment"}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {n.attachmentType === "PDF"
                                    ? "PDF Document"
                                    : n.attachmentType === "IMAGE"
                                    ? "Image"
                                    : "Link"}
                                </p>
                              </div>
                            </div>

                            {/* VIEW BUTTON — opens popup */}
                            <button
                              onClick={() => setPreviewNotice(n)}
                              className="flex-shrink-0 ml-3 px-4 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition flex items-center gap-1.5"
                            >
                              <Paperclip size={12} /> View
                            </button>
                          </div>
                        )}

                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* FULL PREVIEW MODAL */}
      {previewNotice && (
        <PreviewModal
          notice={previewNotice}
          onClose={() => setPreviewNotice(null)}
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
    d
      ? new Date(d).toLocaleDateString("en-IN", {
          day: "numeric", month: "long", year: "numeric",
        })
      : null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl max-h-[92vh] flex flex-col">

        {/* Header */}
        <div className="p-5 border-b flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-gray-900 text-lg leading-snug">
              {notice.noticeTitle}
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Posted by{" "}
              <span className="font-medium text-gray-600">
                {notice.admin?.username || "Admin"}
              </span>
              {notice.createdAt && <> &nbsp;·&nbsp; {formatDate(notice.createdAt)}</>}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 flex-shrink-0 mt-0.5"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">

          {/* Notice text */}
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
            {notice.noticeContent}
          </p>

          {/* Attachment preview */}
          {notice.attachmentUrl && (
            <div className="border rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-gray-50 border-b flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Paperclip size={14} />
                  {notice.attachmentName || "Attachment"}
                </div>
                <a
                  href={notice.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                >
                  Open in new tab <ExternalLink size={11} />
                </a>
              </div>

              {/* IMAGE full size */}
              {isImage && (
                <img
                  src={notice.attachmentUrl}
                  alt={notice.attachmentName || "Attachment"}
                  className="w-full max-h-96 object-contain bg-gray-50"
                  onError={(e) => { e.target.style.display = "none"; }}
                />
              )}

              {/* PDF embed */}
              {isPDF && (
                <iframe
                  src={notice.attachmentUrl}
                  title={notice.attachmentName || "PDF"}
                  className="w-full h-80 border-0"
                />
              )}

              {/* LINK */}
              {!isImage && !isPDF && (
                <div className="px-4 py-4 text-sm">
                  <p className="text-gray-500 text-xs mb-2">External link:</p>
                  <a
                    href={notice.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline break-all"
                  >
                    {notice.attachmentUrl}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t flex justify-between items-center">
          {notice.attachmentUrl && (
            <a
              href={notice.attachmentUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
            >
              <ExternalLink size={14} /> Open in new tab
            </a>
          )}
          <button
            onClick={onClose}
            className="ml-auto px-5 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200 font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}