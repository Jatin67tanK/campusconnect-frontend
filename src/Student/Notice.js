import { useState, useEffect, useMemo } from "react";
import {
  ChevronDown, Search,
  Paperclip, ExternalLink, FileText, Image, X,
} from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

const FILTERS = ["All", "Today", "This Week", "This Month"];

const ACCENT_COLORS = [
  "border-t-indigo-500",
  "border-t-violet-500",
  "border-t-emerald-500",
  "border-t-amber-400",
  "border-t-rose-400",
  "border-t-blue-500",
];

export default function StudentNotices() {
  const { open } = useSidebar();
  const [activeId,      setActiveId]      = useState(null);
  const [notices,       setNotices]       = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [search,        setSearch]        = useState("");
  const [activeFilter,  setActiveFilter]  = useState("All");
  const [previewNotice, setPreviewNotice] = useState(null);

  useEffect(() => { fetchNotices(); }, []);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const userRole = localStorage.getItem("role")?.toLowerCase();
      const endpoint = userRole === "hod" ? "hod/notices" : "student/notices";
      const res  = await api.get(endpoint);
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
    <div className="min-h-screen bg-[#F4F6FB] overflow-x-hidden font-sans">

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">Notices</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Official announcements from administration.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Search — desktop */}
            <div className="relative w-64 hidden md:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notices…"
                className="w-full h-9 pl-9 pr-4 rounded-xl border border-gray-200 text-sm
                  bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              />
            </div>
            {!loading && (
              <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
                bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full px-4 py-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                {filtered.length} Notices
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="px-8 py-8 flex flex-col gap-6">

          {/* PAGE TITLE + FILTERS */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Notices</h2>
              <p className="text-sm text-gray-500 mt-1">Academic Year 2023–24</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all
                    ${activeFilter === f
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-gray-500 border-gray-200 hover:border-indigo-300 hover:text-indigo-600"}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile search */}
          <div className="relative md:hidden">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notices…"
              className="w-full h-10 pl-9 pr-4 rounded-xl border border-gray-200 text-sm
                bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
            />
          </div>

          {/* ── NOTICES LIST ── */}
          {loading ? (
            <div className="flex flex-col gap-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-200
                  border-t-4 border-t-gray-200 p-6 h-20 animate-pulse shadow-sm" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-indigo-500 shadow-sm px-6 py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100
                flex items-center justify-center mx-auto mb-4">
                <Search className="text-indigo-300" size={26} />
              </div>
              <p className="font-bold text-gray-600 text-sm">No notices found</p>
              <p className="text-gray-400 text-xs mt-1">
                {search ? `No results for "${search}"` : `Nothing for "${activeFilter}"`}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((n, i) => {
                const isOpen      = activeId === n.noticeId;
                const accentBorder = ACCENT_COLORS[i % ACCENT_COLORS.length];

                return (
                  <div
                    key={n.noticeId}
                    className={`bg-white rounded-2xl border border-gray-200 border-t-4
                      ${accentBorder} shadow-sm hover:shadow-md
                      transition-all duration-200 overflow-hidden`}
                  >
                    {/* ── ACCORDION HEADER ── */}
                    <button
                      onClick={() => toggle(n.noticeId)}
                      className="w-full flex items-start justify-between px-6 py-5 text-left gap-4"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        {/* Index pill */}
                        <span className="w-8 h-8 rounded-xl bg-gray-100 flex items-center
                          justify-center text-xs font-black text-gray-500 shrink-0 mt-0.5">
                          {String(i + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-gray-900 leading-snug">
                            {n.noticeTitle}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 mt-1">
                            <p className="text-xs text-indigo-500 font-medium">
                              {formatDate(n.createdAt)
                                ? `Posted on ${formatDate(n.createdAt)}`
                                : `By ${n.admin?.username || "Admin"}`}
                            </p>
                            {/* Attachment pill */}
                            {n.attachmentUrl && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5
                                bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-bold
                                border border-indigo-100">
                                {n.attachmentType === "PDF"   ? <FileText size={10} />
                                : n.attachmentType === "IMAGE" ? <Image size={10} />
                                : <ExternalLink size={10} />}
                                {n.attachmentName || "Attachment"}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <ChevronDown
                        size={18}
                        className={`text-gray-400 shrink-0 mt-1 transition-transform duration-200
                          ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    {/* ── ACCORDION BODY ── */}
                    {isOpen && (
                      <div className="px-6 pb-6 border-t border-gray-100 pt-4 space-y-4">

                        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                          {n.noticeContent}
                        </p>

                        {/* Attachment row */}
                        {n.attachmentUrl && (
                          <div className="flex items-center justify-between p-3
                            bg-gray-50 border border-gray-200 rounded-xl">
                            <div className="flex items-center gap-2 min-w-0">
                              {n.attachmentType === "PDF"
                                ? <FileText size={18} className="text-rose-500 shrink-0" />
                                : n.attachmentType === "IMAGE"
                                ? <Image size={18} className="text-indigo-500 shrink-0" />
                                : <ExternalLink size={18} className="text-gray-500 shrink-0" />}
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-gray-700 truncate">
                                  {n.attachmentName || "Attachment"}
                                </p>
                                <p className="text-[10px] text-gray-400">
                                  {n.attachmentType === "PDF" ? "PDF Document"
                                    : n.attachmentType === "IMAGE" ? "Image"
                                    : "Link"}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => setPreviewNotice(n)}
                              className="shrink-0 ml-3 inline-flex items-center gap-1.5
                                px-4 py-1.5 bg-indigo-600 text-white rounded-xl
                                text-xs font-bold hover:bg-indigo-700
                                active:scale-95 transition-all duration-150"
                            >
                              <Paperclip size={12} /> View
                            </button>
                          </div>
                        )}

                        {/* Posted by footer */}
                        <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                          <div className="w-7 h-7 rounded-lg bg-violet-100 flex items-center
                            justify-center text-[10px] font-black text-violet-600">
                            {(n.admin?.username || "AD").substring(0, 2).toUpperCase()}
                          </div>
                          <p className="text-xs text-gray-400">
                            Posted by:{" "}
                            <span className="font-semibold text-gray-700">
                              {n.admin?.username || "Admin"}
                            </span>
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </main>

      {/* ── PREVIEW MODAL ── */}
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
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl
        max-h-[92vh] flex flex-col border-t-4 border-t-indigo-500">

        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="font-extrabold text-gray-900 text-lg leading-snug">
              {notice.noticeTitle}
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Posted by{" "}
              <span className="font-semibold text-gray-600">
                {notice.admin?.username || "Admin"}
              </span>
              {notice.createdAt && <> &nbsp;·&nbsp; {formatDate(notice.createdAt)}</>}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 shrink-0 mt-0.5
              w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center
              justify-center transition-all"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
            {notice.noticeContent}
          </p>

          {notice.attachmentUrl && (
            <div className="border border-gray-200 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-100
                flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Paperclip size={14} className="text-indigo-500" />
                  {notice.attachmentName || "Attachment"}
                </div>
                <a
                  href={notice.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-indigo-600 hover:underline
                    flex items-center gap-1 font-medium"
                >
                  Open in new tab <ExternalLink size={11} />
                </a>
              </div>

              {isImage && (
                <img
                  src={notice.attachmentUrl}
                  alt={notice.attachmentName || "Attachment"}
                  className="w-full max-h-96 object-contain bg-gray-50"
                  onError={(e) => { e.target.style.display = "none"; }}
                />
              )}
              {isPDF && (
                <iframe
                  src={notice.attachmentUrl}
                  title={notice.attachmentName || "PDF"}
                  className="w-full h-80 border-0"
                />
              )}
              {!isImage && !isPDF && (
                <div className="px-4 py-4 text-sm">
                  <p className="text-gray-400 text-xs mb-2">External link:</p>
                  <a
                    href={notice.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 hover:underline break-all font-medium"
                  >
                    {notice.attachmentUrl}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 flex justify-between items-center
          bg-gray-50 rounded-b-2xl">
          {notice.attachmentUrl ? (
            <a
              href={notice.attachmentUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-indigo-600 hover:underline flex items-center gap-1 font-medium"
            >
              <ExternalLink size={14} /> Open in new tab
            </a>
          ) : <span />}
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-200 rounded-xl text-sm font-semibold
              hover:bg-gray-300 text-gray-700 transition-all active:scale-95"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}