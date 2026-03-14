import { useState, useEffect, useMemo } from "react";
import { ChevronDown, Search } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

const FILTERS = ["All", "Today", "This Week", "This Month"];

export default function StudentNotices() {
  const { open } = useSidebar();
  const [activeId, setActiveId]   = useState(null);
  const [notices, setNotices]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => { fetchNotices(); }, []);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await api.get("student/notices");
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

  // ── DATE FILTER LOGIC ──────────────────────────────────────────────────
  const isInRange = (dateStr) => {
    if (!dateStr) return true;
    const date  = new Date(dateStr);
    const now   = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (activeFilter === "Today") {
      return date >= today;
    }
    if (activeFilter === "This Week") {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      return date >= weekStart;
    }
    if (activeFilter === "This Month") {
      return (
        date.getMonth()     === now.getMonth() &&
        date.getFullYear()  === now.getFullYear()
      );
    }
    return true; // "All"
  };

  // ── COMBINED FILTER + SEARCH ───────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return notices
      .filter((n) =>
        isInRange(n.createdAt) &&
        (n.noticeTitle?.toLowerCase().includes(q) ||
         n.noticeContent?.toLowerCase().includes(q))
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // newest first
  }, [notices, search, activeFilter]);

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Notices</h1>

          {/* SEARCH */}
          <div className="relative w-72 hidden md:block">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notices..."
              className="w-full h-10 pl-9 pr-4 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className={`pt-24 px-6 pb-14 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="w-full max-w-[1100px]">

          {/* TITLE + FILTER ROW */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Notices
              {!loading && (
                <span className="ml-2 text-sm font-normal text-gray-400">
                  ({filtered.length} {filtered.length === 1 ? "notice" : "notices"})
                </span>
              )}
            </h2>

            {/* DAY FILTER PILLS */}
            <div className="flex gap-2 flex-wrap">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition
                    ${activeFilter === f
                      ? "bg-blue-600 text-white shadow"
                      : "bg-white border text-gray-500 hover:border-blue-400 hover:text-blue-600"
                    }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* MOBILE SEARCH */}
          <div className="relative mb-5 md:hidden">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notices..."
              className="w-full h-10 pl-9 pr-4 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          {/* NOTICES LIST */}
          {loading ? (
            <p className="text-center text-gray-400 py-10">Loading notices...</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-14 text-gray-400">
              <p className="text-lg font-medium">No notices found</p>
              <p className="text-sm mt-1">
                {search ? `No results for "${search}"` : `No notices for "${activeFilter}"`}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((n) => {
                const isOpen = activeId === n.noticeId;
                return (
                  <div
                    key={n.noticeId}
                    className="bg-white border rounded-xl overflow-hidden"
                  >
                    <button
                      onClick={() => toggle(n.noticeId)}
                      className="w-full flex items-center justify-between px-6 py-4 text-left"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">{n.noticeTitle}</p>
                        <p className="text-sm text-blue-600 mt-1">
                          {formatDate(n.createdAt)
                            ? `Posted on ${formatDate(n.createdAt)}`
                            : `Posted by ${n.admin?.username || "Admin"}`
                          }
                        </p>
                      </div>
                      <ChevronDown
                        size={20}
                        className={`text-gray-400 transition-transform flex-shrink-0 ml-4 ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-6 pb-5 text-sm text-gray-600 leading-relaxed border-t pt-4">
                        {n.noticeContent}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </main>
    </div>
  );
}