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
        if (Array.isArray(data)) {
          setSubjects(data);
        }
      } catch (error) {
        console.error("Error fetching subjects:", error);
        alert("Failed to load subjects");
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, []);

  const getIconForSubject = (index) => {
    const icons = [
      { icon: <MdCode size={22} />, color: "bg-blue-500", chip: "bg-blue-100 text-blue-600", iconBg: "bg-blue-100 text-blue-600" },
      { icon: <MdList size={22} />, color: "bg-orange-500", chip: "bg-orange-100 text-orange-600", iconBg: "bg-orange-100 text-orange-600" },
      { icon: <MdComputer size={22} />, color: "bg-purple-500", chip: "bg-purple-100 text-purple-600", iconBg: "bg-purple-100 text-purple-600" },
      { icon: <MdLanguage size={22} />, color: "bg-teal-500", chip: "bg-teal-100 text-teal-600", iconBg: "bg-teal-100 text-teal-600" },
      { icon: <MdScience size={22} />, color: "bg-green-500", chip: "bg-green-100 text-green-600", iconBg: "bg-green-100 text-green-600" },
    ];
    return icons[index % icons.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading subjects...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b
        transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">My Subjects</h1>
            <p className="text-sm text-gray-500 hidden sm:block">
              Subjects assigned to you for the current academic term
            </p>
          </div>
        </div>
      </header>

      <main
        className={`pt-24 px-6 pb-14 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="max-w-[1400px] mx-auto w-full">
          {subjects.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              No subjects assigned yet
            </div>
          ) : (
            <div
              className={`
                grid gap-7
                sm:grid-cols-2
                ${
                  open
                    ? "lg:grid-cols-3 xl:grid-cols-4"
                    : "md:grid-cols-3 lg:grid-cols-4"
                }
              `}
            >
              {subjects.map((s, i) => {
                const style = getIconForSubject(i);
                return (
                  <div
                    key={s.subjectId}
                    className="bg-white rounded-2xl border shadow-sm overflow-hidden
                    hover:shadow-md hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className={`h-2 ${style.color}`} />

                    <div className="p-6 min-h-[260px] flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center ${style.iconBg}`}
                          >
                            {style.icon}
                          </div>

                          <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                            ACTIVE
                          </span>
                        </div>

                        <h3 className="font-bold text-lg mb-2 leading-snug">
                          {s.subjectName}
                        </h3>

                        <div className="flex gap-2 mb-5 flex-wrap">
                          <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                            ID: {s.subjectId}
                          </span>
                        </div>
                      </div>

                      <div className="border-t pt-4 text-sm">
                        <div className="grid grid-cols-2 gap-y-3">
                          <div>
                            <p className="text-gray-400 text-xs uppercase">Course</p>
                            <p className="font-semibold">Course {s.courseId}</p>
                          </div>

                          <div>
                            <p className="text-gray-400 text-xs uppercase">Semester</p>
                            <p className="font-semibold">{s.semester}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-center text-gray-400 mt-16 text-sm">
            © 2024 CampusConnect. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}