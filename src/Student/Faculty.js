import { useState, useEffect, useMemo } from "react";
import { Mail, Search, BookOpen } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function FacultyDetails() {
  const { open } = useSidebar();
  const [faculties, setFaculties] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState("");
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
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Faculty Details</h1>
            <p className="text-sm text-gray-500">Your department faculty members</p>
          </div>
          <div className="relative w-64 hidden md:block">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search faculty..."
              className="w-full h-10 pl-9 pr-4 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
        </div>
      </header>

      <main className={`pt-24 px-6 pb-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>

        {/* DEPT FILTER */}
        <div className="flex gap-2 flex-wrap mb-6">
          {depts.map((d) => (
            <button
              key={d}
              onClick={() => setDeptFilter(d)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition
                ${deptFilter === d
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-600 border-gray-200 hover:border-blue-400"}`}
            >
              {d}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-center text-gray-400 py-16">Loading faculty...</p>
        ) : filtered.length === 0 ? (
          <p className="text-center text-gray-400 py-16">No faculty found</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((f) => (
              <div key={f.facultyId} className="bg-white border rounded-xl shadow-sm p-6 flex flex-col">

                {/* AVATAR */}
                <div className="flex justify-center mb-4">
                  <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-2xl font-bold">
                    {f.facultyName?.charAt(0) || "F"}
                  </div>
                </div>

                <h3 className="text-center font-semibold text-gray-900">{f.facultyName}</h3>
                <p className="text-center text-xs text-gray-500 mt-1">{f.department}</p>

                <div className="border-t my-4" />

                {/* ASSIGNED CLASSES */}
                {f.assignedClasses?.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-gray-400 uppercase mb-2 flex items-center gap-1">
                      <BookOpen size={11} /> Classes
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {f.assignedClasses.map((c) => (
                        <span
                          key={c.classId}
                          className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs border border-blue-100"
                        >
                          {c.course?.courseName} Sem {c.semester} {c.section}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* EMAIL */}
                <div className="mt-auto flex items-center gap-2 text-sm text-blue-600 pt-2">
                  <Mail size={14} />
                  <span className="truncate text-xs">{f.user?.email || "—"}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}