import { useNavigate } from "react-router-dom"; // 1. Import hook
import {
  MdCheckCircle,
  MdAssignment,
  MdFolder,
  MdNotifications,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";

export default function FacultyDashboard() {
  const { open } = useSidebar();
  const navigate = useNavigate(); // 2. Initialize navigate

  const cards = [
    {
      title: "Attendance",
      sub: "Mark / View Attendance",
      desc: "Track daily student attendance and review historical records.",
      icon: MdCheckCircle,
      color: "blue",
      path: "/faculty/attendance", // Added Path
    },
    {
      title: "Assignments",
      sub: "Manage Assignments",
      desc: "Create, update, and evaluate student assignments efficiently.",
      icon: MdAssignment,
      color: "violet",
      path: "/faculty/assignment", // Added Path
    },
    {
      title: "Study Material",
      sub: "Upload Study Material",
      desc: "Share notes, PDFs, and learning resources with students.",
      icon: MdFolder,
      color: "emerald",
      path: "/faculty/studymaterial", // Added Path
    },
    {
      title: "Notices",
      sub: "View Notices",
      desc: "Post announcements and keep students informed in real time.",
      icon: MdNotifications,
      color: "amber",
      path: "/faculty/notice", // Added Path
    },
  ];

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
            <h1 className="text-lg font-bold tracking-tight text-gray-900">
              Faculty Dashboard
            </h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Overview of your teaching activities.
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
            bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full px-4 py-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            Live Dashboard
          </span>
        </div>
      </header>

      {/* MAIN */}
      <main className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="px-8 py-8 flex flex-col gap-6">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
              Good Morning, Dr. Sarah 👋
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Academic Year 2023–24 · Computer Science Dept.
            </p>
          </div>

          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {cards.map((c) => (
              <FacultyCard 
                key={c.title} 
                {...c} 
                onClick={() => navigate(c.path)} // 3. Pass navigate function
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= FACULTY CARD ================= */

function FacultyCard({ title, sub, desc, icon: Icon, color, onClick }) {
  const colorMap = {
    blue: {
      border: "border-t-blue-500",
      icon: "bg-blue-100 text-blue-600",
      cta: "text-blue-600",
    },
    violet: {
      border: "border-t-violet-500",
      icon: "bg-violet-100 text-violet-600",
      cta: "text-violet-600",
    },
    emerald: {
      border: "border-t-emerald-500",
      icon: "bg-emerald-100 text-emerald-600",
      cta: "text-emerald-600",
    },
    amber: {
      border: "border-t-amber-400",
      icon: "bg-amber-100 text-amber-600",
      cta: "text-amber-600",
    },
  };

  const col = colorMap[color];

  return (
    <div
      onClick={onClick} // 4. Trigger navigation on click
      className={`bg-white rounded-2xl border border-gray-200 border-t-4
        ${col.border} shadow-sm hover:shadow-md hover:-translate-y-1
        transition-all duration-200 cursor-pointer p-6 flex flex-col gap-4 group`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${col.icon}`}>
        <Icon size={22} />
      </div>

      <div className="flex-1">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
          {sub}
        </p>
        <h3 className="font-extrabold text-lg text-gray-900 leading-tight">
          {title}
        </h3>
        <p className="text-sm text-gray-400 mt-2 leading-relaxed">{desc}</p>
      </div>

      {/* Visual Indicator */}
      <span className={`text-sm font-semibold ${col.cta} group-hover:translate-x-1 transition-transform`}>
        Open →
      </span>
    </div>
  );
}