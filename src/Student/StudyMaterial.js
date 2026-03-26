import { useEffect, useState, useMemo } from "react";
import { Download, BookOpen, FileText, Search } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

/* ── Color palette cycling ── */
const ACCENT_PALETTE = [
  { border: "border-t-indigo-500",  icon: "bg-indigo-100 text-indigo-600",  badge: "bg-indigo-50 text-indigo-600 border-indigo-200"  },
  { border: "border-t-violet-500",  icon: "bg-violet-100 text-violet-600",  badge: "bg-violet-50 text-violet-600 border-violet-200"  },
  { border: "border-t-emerald-500", icon: "bg-emerald-100 text-emerald-600",badge: "bg-emerald-50 text-emerald-600 border-emerald-200"},
  { border: "border-t-amber-400",   icon: "bg-amber-100 text-amber-600",    badge: "bg-amber-50 text-amber-600 border-amber-200"    },
  { border: "border-t-rose-500",    icon: "bg-rose-100 text-rose-500",      badge: "bg-rose-50 text-rose-500 border-rose-200"      },
  { border: "border-t-sky-500",     icon: "bg-sky-100 text-sky-600",        badge: "bg-sky-50 text-sky-600 border-sky-200"         },
];

const typeBadge = {
  Lecture:    "bg-indigo-50 text-indigo-600 border-indigo-200",
  Assignment: "bg-rose-50 text-rose-500 border-rose-200",
  Syllabus:   "bg-gray-100 text-gray-600 border-gray-200",
  Reference:  "bg-violet-50 text-violet-600 border-violet-200",
  Lab:        "bg-emerald-50 text-emerald-600 border-emerald-200",
  Practice:   "bg-orange-50 text-orange-500 border-orange-200",
  Template:   "bg-sky-50 text-sky-600 border-sky-200",
};

export default function StudentStudyMaterial() {
  const { open } = useSidebar();
  const [materials,       setMaterials]       = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [error,           setError]           = useState("");
  const [activeSubjectId, setActiveSubjectId] = useState(null);
  const [search,          setSearch]          = useState("");

  useEffect(() => {
    api.get("student/materials")
      .then((r) => {
        const data = r.data.data || [];
        setMaterials(data);
        /* auto-select the first subject */
        if (data.length > 0) {
          const firstSubjectId = data[0].subjectId;
          setActiveSubjectId(firstSubjectId);
        }
      })
      .catch((err) => setError(err.response?.data?.message || "Failed to load materials"))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    }) : "—";

  /* Build unique subject list from materials */
  const subjects = useMemo(() => {
    const map = new Map();
    materials.forEach((m, i) => {
      if (!map.has(m.subjectId)) {
        map.set(m.subjectId, {
          subjectId:   m.subjectId,
          subjectName: m.subjectName,
          palette:     ACCENT_PALETTE[map.size % ACCENT_PALETTE.length],
        });
      }
    });
    return [...map.values()];
  }, [materials]);

  /* Active subject palette */
  const activeSubject = subjects.find((s) => s.subjectId === activeSubjectId);
  const c = activeSubject?.palette ?? ACCENT_PALETTE[0];

  /* Filtered materials for active subject + search */
  const filteredMaterials = useMemo(() => {
    const q = search.toLowerCase();
    return materials.filter(
      (m) =>
        m.subjectId === activeSubjectId &&
        (m.title?.toLowerCase().includes(q) ||
          m.subjectName?.toLowerCase().includes(q) ||
          m.facultyName?.toLowerCase().includes(q))
    );
  }, [materials, activeSubjectId, search]);

  return (
    <div className="min-h-screen bg-[#F4F6FB] overflow-x-hidden font-sans">

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">Study Material</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Access and download your course notes and resources.
            </p>
          </div>
          {!loading && (
            <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
              bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full px-4 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {filteredMaterials.length} Files Available
            </span>
          )}
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className={`transition-all duration-300 pt-16 min-h-screen flex flex-col
        ${open ? "ml-64" : "ml-20"}`}>
        <div className="flex-1 flex flex-col px-8 py-8 gap-6">

          {/* PAGE TITLE */}
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Study Material
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {subjects.length} subject{subjects.length !== 1 ? "s" : ""} · Academic Year 2023–24
              </p>
            </div>
          </div>

          {/* ── LOADING ── */}
          {loading ? (
            <div className="flex gap-6 items-start">
              {/* Subject sidebar skeleton */}
              <div className="w-64 shrink-0 flex flex-col gap-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-200
                    border-t-4 border-t-gray-200 h-16 animate-pulse shadow-sm" />
                ))}
              </div>
              {/* Panel skeleton */}
              <div className="flex-1 flex flex-col gap-4">
                <div className="bg-white rounded-2xl border border-gray-200 border-t-4
                  border-t-gray-200 h-20 animate-pulse shadow-sm" />
                <div className="bg-white rounded-2xl border border-gray-200 border-t-4
                  border-t-gray-200 h-64 animate-pulse shadow-sm" />
              </div>
            </div>

          /* ── ERROR ── */
          ) : error ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-rose-500 shadow-sm p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100
                flex items-center justify-center mx-auto mb-4">
                <span className="text-rose-400 text-xl font-black">!</span>
              </div>
              <p className="font-bold text-gray-700 text-sm">{error}</p>
            </div>

          /* ── EMPTY (no materials at all) ── */
          ) : materials.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-indigo-500 shadow-sm p-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100
                flex items-center justify-center mx-auto mb-4">
                <BookOpen className="text-indigo-300" size={26} />
              </div>
              <p className="font-bold text-gray-600 text-sm">No study materials yet</p>
              <p className="text-gray-400 text-xs mt-1">
                Your faculty hasn't uploaded any materials yet.
              </p>
            </div>

          /* ── TWO-COLUMN LAYOUT ── */
          ) : (
            <div className="flex gap-6 items-start">

              {/* LEFT: Subject selector */}
              <div className="w-64 shrink-0 flex flex-col gap-3">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">
                  Select Subject
                </p>
                {subjects.map((s) => {
                  const isActive = activeSubjectId === s.subjectId;
                  const count    = materials.filter((m) => m.subjectId === s.subjectId).length;
                  return (
                    <button
                      key={s.subjectId}
                      onClick={() => { setActiveSubjectId(s.subjectId); setSearch(""); }}
                      className={`w-full text-left rounded-2xl border transition-all duration-150
                        p-4 flex items-center gap-3 group
                        ${isActive
                          ? `bg-white ${s.palette.border} border-t-4 border-x-gray-200
                             border-b-gray-200 shadow-md`
                          : "bg-white border-gray-200 hover:shadow-sm hover:border-gray-300"}`}
                    >
                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center
                        shrink-0 transition-all
                        ${isActive
                          ? s.palette.icon
                          : "bg-gray-100 text-gray-400 group-hover:bg-gray-200"}`}>
                        <FileText size={16} />
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-bold truncate
                          ${isActive ? "text-gray-900" : "text-gray-600"}`}>
                          {s.subjectName}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {count} file{count !== 1 ? "s" : ""}
                        </p>
                      </div>
                      {isActive && (
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          s.palette.icon.split(" ")[0].replace("bg-", "bg-")
                        }`} />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* RIGHT: Materials panel */}
              <div className="flex-1 min-w-0 flex flex-col gap-4">

                {/* Panel header */}
                <div className={`bg-white rounded-2xl border border-gray-200 border-t-4
                  ${c.border} shadow-sm overflow-hidden`}>
                  <div className="px-6 py-5 flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4">
                      <span className={`w-11 h-11 rounded-xl flex items-center
                        justify-center ${c.icon}`}>
                        <BookOpen size={20} />
                      </span>
                      <div>
                        <h3 className="font-extrabold text-gray-900 text-base leading-tight">
                          {activeSubject?.subjectName || "—"}
                        </h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {filteredMaterials.length} file{filteredMaterials.length !== 1 ? "s" : ""} available
                        </p>
                      </div>
                    </div>
                    {/* Search */}
                    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200
                      rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-300
                      transition w-56">
                      <Search size={13} className="text-gray-400 shrink-0" />
                      <input
                        type="text"
                        placeholder="Search files…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="bg-transparent text-sm text-gray-700 placeholder-gray-300
                          focus:outline-none w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Material rows */}
                <div className={`bg-white rounded-2xl border border-gray-200 border-t-4
                  ${c.border} shadow-sm overflow-hidden`}>

                  {/* Column headers */}
                  <div className="grid grid-cols-12 px-6 py-3 text-[10px] font-bold
                    text-gray-400 uppercase tracking-widest border-b border-gray-100 bg-gray-50">
                    <div className="col-span-1">#</div>
                    <div className="col-span-5">Title</div>
                    <div className="col-span-2">Faculty</div>
                    <div className="col-span-2">Date</div>
                    <div className="col-span-2 text-right">Download</div>
                  </div>

                  {/* Empty (no search results) */}
                  {filteredMaterials.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <div className="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100
                        flex items-center justify-center mx-auto mb-3">
                        <FileText size={22} className="text-gray-300" />
                      </div>
                      <p className="font-bold text-gray-500 text-sm">No materials found</p>
                      <p className="text-gray-400 text-xs mt-1">
                        {search
                          ? `No results for "${search}"`
                          : "No materials uploaded for this subject yet."}
                      </p>
                    </div>
                  ) : (
                    filteredMaterials.map((m, i) => (
                      <div
                        key={m.materialId ?? i}
                        className={`grid grid-cols-12 px-6 py-4 items-center
                          hover:bg-gray-50 transition-colors duration-150
                          ${i !== filteredMaterials.length - 1 ? "border-b border-gray-100" : ""}`}
                      >
                        {/* # */}
                        <div className="col-span-1">
                          <span className="w-6 h-6 rounded-lg bg-gray-100 flex items-center
                            justify-center text-[10px] font-bold text-gray-400">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                        </div>

                        {/* Title + subject badge */}
                        <div className="col-span-5 pr-3">
                          <p className="text-sm font-bold text-gray-900 leading-snug">
                            {m.title || m.materialTitle}
                          </p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="text-[10px] text-gray-400 font-medium">
                              {m.subjectName}
                            </span>
                            {m.type && (
                              <span className={`px-2 py-0.5 rounded-full text-[9px]
                                font-bold border
                                ${typeBadge[m.type] || "bg-gray-100 text-gray-500 border-gray-200"}`}>
                                {m.type}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Faculty */}
                        <div className="col-span-2 pr-3">
                          <p className="text-xs text-gray-500 font-medium truncate">
                            {m.facultyName || "—"}
                          </p>
                        </div>

                        {/* Date */}
                        <div className="col-span-2">
                          <p className="text-xs text-gray-400">
                            {formatDate(m.uploadedAt)}
                          </p>
                        </div>

                        {/* Download */}
                        <div className="col-span-2 flex justify-end">
                          {m.filePath ? (
                            <a
                              href={m.filePath}
                              target="_blank"
                              rel="noreferrer"
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5
                                rounded-xl text-xs font-bold ${c.icon}
                                hover:opacity-80 active:scale-95 transition-all duration-150`}
                            >
                              <Download size={13} /> Download
                            </a>
                          ) : (
                            <span className="text-[10px] font-bold text-gray-400
                              border border-gray-200 px-3 py-1.5 rounded-xl bg-gray-50">
                              No file
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}

                  {/* Footer */}
                  {filteredMaterials.length > 0 && (
                    <div className="px-6 py-3 border-t border-gray-100 bg-gray-50">
                      <p className="text-xs text-gray-400 font-medium">
                        {filteredMaterials.length} material
                        {filteredMaterials.length !== 1 ? "s" : ""} available for this subject
                      </p>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}