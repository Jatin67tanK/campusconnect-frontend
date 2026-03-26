import { useState, useEffect } from "react";
import {
  MdCode,
  MdList,
  MdComputer,
  MdLanguage,
  MdScience,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";
import { getFacultySubjects } from "../api/facultyApi";

export default function Subjects() {
  const { open } = useSidebar();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const data = await getFacultySubjects();
        if (Array.isArray(data)) setSubjects(data);
      } catch (error) {
        console.error("Error fetching subjects:", error);
        alert("Failed to load subjects");
      } finally {
        setLoading(false);
      }
    };
    fetchSubjects();
  }, []);

  const styleMap = [
    {
      accentBorder: "border-t-blue-500",
      icon: <MdCode size={20} />,
      iconBg: "bg-blue-100 text-blue-600",
      typeBadge: "bg-blue-50 text-blue-600 border-blue-200",
    },
    {
      accentBorder: "border-t-orange-400",
      icon: <MdList size={20} />,
      iconBg: "bg-orange-100 text-orange-600",
      typeBadge: "bg-orange-50 text-orange-500 border-orange-200",
    },
    {
      accentBorder: "border-t-violet-500",
      icon: <MdComputer size={20} />,
      iconBg: "bg-violet-100 text-violet-600",
      typeBadge: "bg-violet-50 text-violet-600 border-violet-200",
    },
    {
      accentBorder: "border-t-blue-500",
      icon: <MdLanguage size={20} />,
      iconBg: "bg-blue-100 text-blue-600",
      typeBadge: "bg-blue-50 text-blue-600 border-blue-200",
    },
    {
      accentBorder: "border-t-teal-500",
      icon: <MdScience size={20} />,
      iconBg: "bg-teal-100 text-teal-600",
      typeBadge: "bg-teal-50 text-teal-600 border-teal-200",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <span className="w-8 h-8 rounded-full border-4 border-indigo-200 border-t-indigo-500 animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Loading subjects…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {/* HEADER */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
          shadow-sm transition-all duration-300 z-30
          ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">My Subjects</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Subjects assigned for the current academic term.
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
            bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full px-4 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            {subjects.length} Subjects
          </span>
        </div>
      </header>

      {/* MAIN */}
      <div className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="px-8 py-8 flex flex-col gap-6">

          {/* PAGE TITLE */}
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">My Subjects</h2>
            <p className="text-sm text-gray-500 mt-1">Academic Year 2023–24 · Current Term</p>
          </div>

          {/* GRID */}
          {subjects.length === 0 ? (
            <div className="text-center py-20 text-gray-400 text-sm font-medium">
              No subjects assigned yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {subjects.map((s, i) => {
                const style = styleMap[i % styleMap.length];
                return (
                  <div
                    key={s.subjectId}
                    className={`bg-white rounded-2xl border border-gray-200 border-t-4
                      ${style.accentBorder} shadow-sm hover:shadow-md hover:-translate-y-1
                      transition-all duration-200 cursor-pointer flex flex-col p-6 gap-4`}
                  >
                    {/* TOP ROW — icon + active badge */}
                    <div className="flex items-start justify-between">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${style.iconBg}`}>
                        {style.icon}
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full
                        text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
                        <span className="w-1 h-1 rounded-full bg-emerald-500" />
                        ACTIVE
                      </span>
                    </div>

                    {/* SUBJECT NAME + BADGES */}
                    <div>
                      <h3 className="font-extrabold text-gray-900 leading-snug">
                        {s.subjectName}
                      </h3>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        <span className="text-[10px] font-bold border px-2.5 py-0.5 rounded-full
                          bg-gray-50 text-gray-500 border-gray-200">
                          ID: {s.subjectId}
                        </span>
                        <span className={`text-[10px] font-bold border px-2.5 py-0.5 rounded-full ${style.typeBadge}`}>
                          {s.subjectCode || "THEORY"}
                        </span>
                      </div>
                    </div>

                    {/* FOOTER GRID */}
                    <div className="border-t border-gray-100 pt-4 grid grid-cols-2 gap-3">
                      {[
                        { label: "Course",   value: `Course ${s.courseId}` },
                        { label: "Semester", value: s.semester             },
                      ].map((d) => (
                        <div key={d.label}>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            {d.label}
                          </p>
                          <p className="text-sm font-semibold text-gray-800 mt-0.5">{d.value}</p>
                        </div>
                      ))}
                    </div>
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