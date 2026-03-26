import { useState, useEffect, useMemo } from "react";
import { useSidebar } from "../Context/SidebarContext";
import { getAllNotices } from "../api/facultyApi";
import { MdSearch, MdExpandMore, MdExpandLess } from "react-icons/md";

const ACCENT_COLORS = [
  "border-l-indigo-500",
  "border-l-violet-500",
  "border-l-emerald-500",
  "border-l-amber-400",
  "border-l-rose-400",
  "border-l-blue-500",
];

export default function Notices() {
  const { open } = useSidebar();
  const [notices,   setNotices]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [expanded,  setExpanded]  = useState({});

  // Filter states
  const [search,     setSearch]     = useState("");
  const [dateFilter, setDateFilter] = useState("all");   // all | today | week | month
  const [fileFilter, setFileFilter] = useState("all");   // all | with | without
  const [sortOrder,  setSortOrder]  = useState("newest"); // newest | oldest

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const response = await getAllNotices();
        if (response.status === "SUCCESS" && Array.isArray(response.data)) {
          setNotices(response.data);
        }
      } catch (error) {
        console.error("Error fetching notices:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNotices();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
    });
  };

  const toggleExpand = (id) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  /* ── filtered + sorted list ── */
  const filteredNotices = useMemo(() => {
    const now   = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let result = [...notices];

    // search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (n) =>
          n.noticeTitle?.toLowerCase().includes(q) ||
          n.noticeContent?.toLowerCase().includes(q) ||
          n.postedByName?.toLowerCase().includes(q)
      );
    }

    // date filter
    if (dateFilter === "today") {
      result = result.filter((n) => {
        const d = new Date(n.createdAt);
        return d >= today;
      });
    } else if (dateFilter === "week") {
      const weekAgo = new Date(today); weekAgo.setDate(today.getDate() - 7);
      result = result.filter((n) => new Date(n.createdAt) >= weekAgo);
    } else if (dateFilter === "month") {
      const monthAgo = new Date(today); monthAgo.setMonth(today.getMonth() - 1);
      result = result.filter((n) => new Date(n.createdAt) >= monthAgo);
    }

    // file filter
    if (fileFilter === "with")    result = result.filter((n) =>  n.attachmentUrl);
    if (fileFilter === "without") result = result.filter((n) => !n.attachmentUrl);

    // sort
    result.sort((a, b) => {
      const diff = new Date(b.createdAt) - new Date(a.createdAt);
      return sortOrder === "newest" ? diff : -diff;
    });

    return result;
  }, [notices, search, dateFilter, fileFilter, sortOrder]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <span className="w-8 h-8 rounded-full border-4 border-indigo-200 border-t-indigo-500 animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Loading notices…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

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
          <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
            bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full px-4 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            {filteredNotices.length} of {notices.length} Notices
          </span>
        </div>
      </header>

      <div className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="px-8 py-8 flex flex-col gap-6">

          {/* PAGE TITLE */}
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Notices</h2>
            <p className="text-sm text-gray-500 mt-1">Academic Year 2023–24</p>
          </div>

          {/* ── FILTER BAR ── */}
          <div className="bg-white rounded-2xl border border-gray-200 border-t-4
            border-t-indigo-500 shadow-sm px-6 py-4 flex flex-col gap-4">

            {/* Row 1 — search + count */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-gray-400 font-semibold">
                {filteredNotices.length} of {notices.length} notices
              </p>
              {/* Search */}
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200
                rounded-xl px-4 py-2 focus-within:ring-2 focus-within:ring-indigo-300 transition
                w-full sm:w-72">
                <MdSearch className="text-gray-400 shrink-0" size={16} />
                <input
                  type="text"
                  placeholder="Search title, content, posted by…"
                  className="bg-transparent text-sm text-gray-700 placeholder-gray-300
                    focus:outline-none w-full"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Row 2 — date pills + file pills + sort */}
            <div className="flex flex-wrap items-center gap-4">

              {/* Date filter */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                  Date:
                </span>
                {[
                  { val: "all",   label: "All"        },
                  { val: "today", label: "Today"      },
                  { val: "week",  label: "This Week"  },
                  { val: "month", label: "This Month" },
                ].map((f) => (
                  <button
                    key={f.val}
                    onClick={() => setDateFilter(f.val)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all
                      ${dateFilter === f.val
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-gray-500 border-gray-200 hover:border-indigo-300 hover:text-indigo-600"}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Divider */}
              <div className="h-5 w-px bg-gray-200 hidden sm:block" />

              {/* File filter */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                  Files:
                </span>
                {[
                  { val: "all",     label: "All"       },
                  { val: "with",    label: "With File" },
                  { val: "without", label: "No File"   },
                ].map((f) => (
                  <button
                    key={f.val}
                    onClick={() => setFileFilter(f.val)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all
                      ${fileFilter === f.val
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-white text-gray-500 border-gray-200 hover:border-indigo-300 hover:text-indigo-600"}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Divider */}
              <div className="h-5 w-px bg-gray-200 hidden sm:block" />

              {/* Sort */}
              <button
                onClick={() => setSortOrder((p) => p === "newest" ? "oldest" : "newest")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold
                  border border-gray-200 bg-white text-gray-600 hover:border-indigo-300
                  hover:text-indigo-600 transition-all"
              >
                ↕ {sortOrder === "newest" ? "Newest First" : "Oldest First"}
              </button>
            </div>
          </div>

          {/* ── NOTICES LIST ── */}
          {filteredNotices.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm
              px-6 py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100
                flex items-center justify-center mx-auto mb-4">
                <MdSearch className="text-indigo-300" size={26} />
              </div>
              <p className="font-bold text-gray-600 text-sm">No notices found</p>
              <p className="text-gray-400 text-xs mt-1">Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {filteredNotices.map((n, i) => {
                const accentBorder = ACCENT_COLORS[i % ACCENT_COLORS.length];
                const isOpen = !!expanded[n.noticeId];

                return (
                  <div
                    key={n.noticeId}
                    className={`bg-white rounded-2xl border border-gray-200 border-l-4
                      ${accentBorder} shadow-sm hover:shadow-md
                      transition-all duration-200 overflow-hidden`}
                  >
                    {/* ── Card header (always visible) ── */}
                    <div
                      className="px-6 py-5 flex items-start justify-between gap-4 cursor-pointer"
                      onClick={() => toggleExpand(n.noticeId)}
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        {/* Index pill */}
                        <span className="w-8 h-8 rounded-xl bg-gray-100 flex items-center
                          justify-center text-xs font-black text-gray-500 shrink-0 mt-0.5">
                          {String(i + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0">
                          {/* Category badge — use noticeType or a fallback */}
                          {n.noticeType && (
                            <span className="inline-block mb-1.5 text-[10px] font-bold
                              px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600
                              border border-indigo-200">
                              {n.noticeType}
                            </span>
                          )}
                          <h2 className="font-bold text-gray-900 leading-snug">
                            {n.noticeTitle}
                          </h2>
                          <p className="text-xs text-gray-400 mt-0.5">
                            Posted on {formatDate(n.createdAt)}
                          </p>
                        </div>
                      </div>

                      {/* Expand chevron */}
                      <span className="shrink-0 text-gray-400 mt-1">
                        {isOpen
                          ? <MdExpandLess size={20} />
                          : <MdExpandMore size={20} />}
                      </span>
                    </div>

                    {/* ── Expanded body ── */}
                    {isOpen && (
                      <div className="px-6 pb-6 border-t border-gray-100">
                        <p className="text-sm text-gray-600 leading-relaxed mt-4">
                          {n.noticeContent}
                        </p>

                        {/* Attachment */}
                        {n.attachmentUrl && (
                          <div className="mt-4">
                            <a
                              href={
                                n.attachmentUrl.startsWith("http")
                                  ? n.attachmentUrl
                                  : `http://localhost:8080/files/${n.attachmentUrl}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50
                                text-indigo-600 border border-indigo-200 rounded-xl text-sm
                                font-semibold hover:bg-indigo-100 active:scale-95
                                transition-all duration-150"
                            >
                              <span>
                                {n.attachmentUrl.endsWith(".pdf") ? "📕" : "🖼️"}
                              </span>
                              <span>{n.attachmentName || "View Attachment"}</span>
                            </a>
                          </div>
                        )}

                        {/* Footer */}
                        <div className="flex items-center gap-3 mt-6 pt-4 border-t border-gray-100">
                          <div className="w-8 h-8 rounded-xl bg-violet-100 flex items-center
                            justify-center text-xs font-black text-violet-600">
                            {n.postedByName
                              ? n.postedByName.substring(0, 2).toUpperCase()
                              : "AD"}
                          </div>
                          <p className="text-xs text-gray-400">
                            Posted by:{" "}
                            <span className="font-semibold text-gray-700">
                              {n.postedByName || "Admin"}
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
      </div>
    </div>
  );
}