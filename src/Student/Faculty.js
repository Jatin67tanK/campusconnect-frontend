import { useSidebar } from "../Context/SidebarContext";
import { Mail } from "lucide-react";

/* ================= FACULTY DETAILS ================= */

export default function FacultyDetails() {
  const { open } = useSidebar();

  const faculty = [
    {
      name: "Dr. Sarah Smith",
      role: "Associate Professor",
      dept: "Computer Science Dept.",
      subjects: "Data Structures, Advanced Algorithms",
      email: "s.smith@campusconnect.edu",
      img: "https://i.pravatar.cc/150?img=47",
    },
    {
      name: "Prof. James Wilson",
      role: "Professor & HOD",
      dept: "Mathematics Dept.",
      subjects: "Engineering Calculus, Linear Algebra",
      email: "j.wilson@campusconnect.edu",
      img: "https://i.pravatar.cc/150?img=59",
    },
    {
      name: "Dr. Emily Chen",
      role: "Assistant Professor",
      dept: "Physics Dept.",
      subjects: "Quantum Mechanics, Applied Physics",
      email: "e.chen@campusconnect.edu",
      img: "https://i.pravatar.cc/150?img=32",
    },
    {
      name: "Prof. Michael Brown",
      role: "Senior Lecturer",
      dept: "English Dept.",
      subjects: "Technical Writing, English Literature",
      email: "m.brown@campusconnect.edu",
      img: "https://i.pravatar.cc/150?img=65",
    },
    {
      name: "Dr. Lisa Taylor",
      role: "Professor",
      dept: "Chemistry Dept.",
      subjects: "Organic Chemistry, Lab Practices",
      email: "l.taylor@campusconnect.edu",
      img: "https://i.pravatar.cc/150?img=44",
    },
    {
      name: "Prof. David Clark",
      role: "Assistant Professor",
      dept: "Biology Dept.",
      subjects: "Genetics, Human Anatomy",
      email: "d.clark@campusconnect.edu",
      img: "https://i.pravatar.cc/150?img=68",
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
              Faculty Details
            </h1>
            <p className="text-sm text-gray-500">
              View your faculty members and their details
            </p>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                John Doe
              </p>
              <p className="text-xs text-gray-500">
                B.Tech • CS • Sem 4
              </p>
            </div>

            <img
              src="https://i.pravatar.cc/40?img=12"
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
        <div className="max-w-7xl">
          <p className="text-xs font-semibold tracking-wide text-gray-500 mb-4 uppercase">
            Faculty List
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {faculty.map((f, i) => (
              <div
                key={i}
                className="bg-white border rounded-xl shadow-sm p-6 flex flex-col"
              >
                {/* AVATAR */}
                <div className="flex justify-center mb-4">
                  <img
                    src={f.img}
                    alt={f.name}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                </div>

                {/* NAME */}
                <h3 className="text-center font-semibold text-gray-900">
                  {f.name}
                </h3>

                <p className="text-center text-sm text-blue-600 font-medium mt-1">
                  {f.role}
                </p>

                <p className="text-center text-xs text-gray-500 mt-1">
                  {f.dept}
                </p>

                <div className="border-t my-4" />

                {/* SUBJECTS */}
                <p className="text-xs font-semibold text-gray-400 uppercase mb-1">
                  Subjects Handled
                </p>
                <p className="text-sm text-gray-700 mb-4">
                  {f.subjects}
                </p>

                {/* EMAIL */}
                <div className="mt-auto flex items-center gap-2 text-sm text-blue-600">
                  <Mail size={16} />
                  <span>{f.email}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}