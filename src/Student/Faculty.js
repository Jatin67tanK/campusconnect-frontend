import { useState, useEffect, useMemo } from "react";
import { Mail, Search, BookOpen } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

const ACCENT_COLORS = [
  "border-t-indigo-500",
  "border-t-violet-500",
  "border-t-emerald-500",
  "border-t-amber-400",
  "border-t-rose-400",
  "border-t-blue-500",
];

const AVATAR_COLORS = [
  "bg-indigo-100 text-indigo-600",
  "bg-violet-100 text-violet-600",
  "bg-emerald-100 text-emerald-600",
  "bg-amber-100 text-amber-600",
  "bg-rose-100 text-rose-500",
  "bg-blue-100 text-blue-600",
];

export default function FacultyDetails() {
  const { open } = useSidebar();
  const [faculties,  setFaculties]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [deptFilter, setDeptFilter] = useState("All");

  useEffect(() => {
    api.get("faculty/faculties")
      .then((r) => setFaculties(r.data.data || []))
      .catch((err) => console.error("Failed to fetch faculties", err))
      .finally(() => setLoading(false));
  }, []);

  const depts = ["All", ...new Set(faculties.map((f) => f.department).filter(Boolean))];

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return faculties.filter((f) => {
      const matchSearch =
        f.facultyName?.toLowerCase().includes(q) ||
        f.department?.toLowerCase().includes(q);
      const matchDept = deptFilter === "All" || f.department === deptFilter;
      return matchSearch && matchDept && f.user?.active !== false;
    });
  }, [faculties, search, deptFilter]);

  return (
    <div className="min-h-screen bg-[#F4F6FB] overflow-x-hidden font-sans">

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">Faculty Details</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Your department faculty members.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Search — desktop */}
            <div className="relative w-64 hidden md:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search faculty…"
                className="w-full h-9 pl-9 pr-4 rounded-xl border border-gray-200 text-sm
                  bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
              />
            </div>
            {!loading && (
              <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
                bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full px-4 py-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                {filtered.length} Faculty
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="px-8 py-8 flex flex-col gap-6">

          {/* PAGE TITLE */}
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
              Faculty Details
            </h2>
            <p className="text-sm text-gray-500 mt-1">Academic Year 2023–24</p>
          </div>

          {/* Mobile search */}
          <div className="relative md:hidden">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search faculty…"
              className="w-full h-10 pl-9 pr-4 rounded-xl border border-gray-200 text-sm
                bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
            />
          </div>

          {/* ── DEPT FILTER ── */}
          <div className="flex gap-2 flex-wrap">
            {depts.map((d) => (
              <button
                key={d}
                onClick={() => setDeptFilter(d)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all
                  ${deptFilter === d
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-gray-500 border-gray-200 hover:border-indigo-300 hover:text-indigo-600"}`}
              >
                {d}
              </button>
            ))}
          </div>

          {/* ── LOADING ── */}
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-200
                  border-t-4 border-t-gray-200 p-6 h-56 animate-pulse shadow-sm" />
              ))}
            </div>

          /* ── EMPTY ── */
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-indigo-500 shadow-sm px-6 py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100
                flex items-center justify-center mx-auto mb-4">
                <Search className="text-indigo-300" size={26} />
              </div>
              <p className="font-bold text-gray-600 text-sm">No faculty found</p>
              <p className="text-gray-400 text-xs mt-1">Try adjusting your search or filter.</p>
            </div>

          /* ── GRID ── */
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((f, i) => {
                const accentBorder = ACCENT_COLORS[i % ACCENT_COLORS.length];
                const avatarColor  = AVATAR_COLORS[i % AVATAR_COLORS.length];
                const initials     = f.facultyName
                  ? f.facultyName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
                  : "F";

                return (
                  <div
                    key={f.facultyId}
                    className={`bg-white rounded-2xl border border-gray-200 border-t-4
                      ${accentBorder} shadow-sm hover:shadow-md hover:-translate-y-0.5
                      transition-all duration-200 flex flex-col p-6`}
                  >
                    {/* Avatar */}
                    <div className="flex justify-center mb-4">
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center
                        text-xl font-black ${avatarColor}`}>
                        {initials}
                      </div>
                    </div>

                    {/* Name + dept */}
                    <h3 className="text-center font-extrabold text-gray-900 leading-tight">
                      {f.facultyName}
                    </h3>
                    <p className="text-center text-[11px] font-bold text-gray-400
                      uppercase tracking-widest mt-1">
                      {f.department}
                    </p>

                    <div className="border-t border-gray-100 my-4" />

                    {/* Assigned classes */}
                    {f.assignedClasses?.length > 0 && (
                      <div className="mb-3">
                        <p className="text-[10px] font-bold text-gray-400 uppercase
                          tracking-widest mb-2 flex items-center gap-1">
                          <BookOpen size={10} /> Classes
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {f.assignedClasses.map((c) => (
                            <span
                              key={c.classId}
                              className="px-2.5 py-0.5 bg-indigo-50 text-indigo-600
                                rounded-full text-[10px] font-bold border border-indigo-100"
                            >
                              {c.course?.courseName} Sem {c.semester} {c.section}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Email */}
                    <div className="mt-auto flex items-center gap-2 pt-3
                      border-t border-gray-100">
                      <Mail size={13} className="text-gray-400 shrink-0" />
                      <span className="text-xs font-medium text-gray-500 truncate">
                        {f.user?.email || "—"}
                      </span>
                    </div>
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