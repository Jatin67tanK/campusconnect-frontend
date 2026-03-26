import {
  LayoutDashboard,
  User,
  CalendarCheck,
  IndianRupee,
  Bell,
  FileBarChart2,
  BookOpen,
  CalendarDays,
  FolderOpen,
  MessageCircle,
  Receipt,
  LifeBuoy,
  Info,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSidebar } from "../Context/SidebarContext";
import Logo from "../Assets/Logo.png";

export default function StudentSidebar() {
  const { open, toggleSidebar } = useSidebar();
  const navigate = useNavigate();

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/student/dashboard" },
    { name: "Student Profile", icon: User, path: "/student/profile" },
    { name: "Attendance", icon: CalendarCheck, path: "/student/attendance" },
    { name: "Student Fees", icon: IndianRupee, path: "/student/fees" },
    { name: "Notice", icon: Bell, path: "/student/notice" },
    { name: "Internal Marks", icon: FileBarChart2, path: "/student/internalmarks" },
    { name: "Assignment", icon: BookOpen, path: "/student/assignment" },
    { name: "Timetable", icon: CalendarDays, path: "/student/timetable" },
    { name: "Faculty", icon: CalendarDays, path: "/student/faculty" },
    { name: "Study Material", icon: FolderOpen, path: "/student/studymaterial" },
    { name: "Feedback Form", icon: MessageCircle, path: "/student/feedback" },
    { name: "Payment Receipt", icon: Receipt, path: "/student/payment" },
    { name: "Help and Support", icon: LifeBuoy, path: "/student/support" },
    { name: "About Us", icon: Info, path: "/student/about" },
    { name: "Privacy Policy", icon: ShieldCheck, path: "/student/privacy" },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-white z-40
      transition-all duration-300
      ${open ? "w-64" : "w-20"}`}
    >
      {/* ===== HEADER ===== */}
      <div className="h-16 flex items-center justify-between px-4 border-b">

        {/* LOGO */}
        <div className="flex items-center gap-3">
          {open && (
            <img
              src={Logo}
              alt="Campus Connect"
              className="w-8 h-8 object-contain transition-all"
            />
          )}

          {open && (
            <span className="font-semibold text-gray-800 whitespace-nowrap">
              Campus Connect
            </span>
          )}
        </div>

        {/* ===== UNIFIED HAMBURGER ===== */}
        <button
          onClick={toggleSidebar}
          className="relative w-9 h-9 flex flex-col justify-center items-center gap-[6px]
          rounded-lg hover:bg-gray-100 transition"
        >
          {/* Top */}
          <span
            className={`w-6 h-[2px] rounded-full bg-violet-600
            transition-all duration-300
            ${open ? "rotate-45 translate-y-[8px]" : ""}`}
          />

          {/* Middle */}
          <span
            className={`w-6 h-[2px] rounded-full bg-violet-600
            transition-all duration-300
            ${open ? "opacity-0 scale-x-0" : ""}`}
          />

          {/* Bottom */}
          <span
            className={`w-6 h-[2px] rounded-full
            transition-all duration-300
            ${
              open
                ? "-rotate-45 -translate-y-[8px] bg-red-500"
                : "bg-violet-600"
            }`}
          />
        </button>
      </div>

      {/* ===== NAV ===== */}
      <nav className="mt-4 flex flex-col gap-1 px-2">
        {navItems.map(({ name, icon: Icon, path }) => (
          <NavLink
            key={name}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium
              transition-all duration-200
              ${
                isActive
                  ? "bg-violet-100 text-violet-600"
                  : "text-gray-600 hover:bg-gray-100"
              }`
            }
          >
            <Icon size={18} />
            {open && <span>{name}</span>}
          </NavLink>
        ))}
      </nav>

      {/* ===== LOGOUT ===== */}
      <div className="absolute bottom-4 w-full px-2">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm
          text-red-600 hover:bg-red-50 w-full transition"
        >
          <LogOut size={18} />
          {open && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}