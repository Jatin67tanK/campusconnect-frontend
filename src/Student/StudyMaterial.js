import { Download } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

/* ================= STUDENT STUDY MATERIAL ================= */

export default function StudentStudyMaterial() {
  const { open } = useSidebar();

  const materials = [
    {
      title: "Data Structures & Algorithms – Unit 3 Notes",
      subject: "Computer Science 101",
      faculty: "Prof. Sarah Williams",
      date: "Oct 24, 2023",
      isNew: true,
    },
    {
      title: "Linear Algebra Practice Set",
      subject: "Mathematics II",
      faculty: "Dr. Alan Grant",
      date: "Oct 22, 2023",
    },
    {
      title: "Physics Lab Manual – Sem 4",
      subject: "Applied Physics",
      faculty: "Prof. Richard Fey",
      date: "Oct 20, 2023",
    },
    {
      title: "Database Management Systems – SQL Cheatsheet",
      subject: "DBMS",
      faculty: "Dr. Emily Chen",
      date: "Oct 18, 2023",
    },
    {
      title: "Software Engineering – Requirements Spec Template",
      subject: "Software Engineering",
      faculty: "Prof. James Wilson",
      date: "Oct 15, 2023",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b
        transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Study Material
            </h1>
            <p className="text-sm text-gray-500">
              Access and download your course materials, notes, and practice sets.
            </p>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                Alex Johnson
              </p>
              <p className="text-xs text-gray-500">
                B.Tech CS • Sem 4
              </p>
            </div>

            <img
              src="https://i.pravatar.cc/40?img=13"
              alt="Student"
              className="w-9 h-9 rounded-full object-cover"
            />
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 px-6 pb-16 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="space-y-4 max-w-5xl">
          {materials.map((m, i) => (
            <div
              key={i}
              className="bg-white border rounded-xl p-5 flex justify-between items-center shadow-sm hover:shadow transition"
            >
              {/* LEFT */}
              <div className="flex gap-4 items-start">
                {/* PDF ICON */}
                <div className="w-11 h-11 rounded-lg bg-red-50 flex items-center justify-center">
                  <span className="text-red-600 text-xs font-bold">
                    PDF
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">
                      {m.title}
                    </h3>

                    {m.isNew && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                        New
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-gray-500 mt-0.5">
                    {m.subject}
                  </p>

                  <div className="flex gap-4 mt-2 text-xs text-gray-400">
                    <span>{m.faculty}</span>
                    <span>{m.date}</span>
                  </div>
                </div>
              </div>

              {/* RIGHT */}
              <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
                <Download size={16} />
                Download Material
              </button>
            </div>
          ))}

          <p className="text-center text-gray-400 text-sm pt-8">
            You've reached the end of the list
          </p>
        </div>
      </main>
    </div>
  );
}