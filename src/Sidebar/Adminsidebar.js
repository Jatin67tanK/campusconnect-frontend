// import {
//   LayoutDashboard,
//   Users,
//   UserCheck,
//   BookOpen,
//   Bell,
//   IndianRupee,
//   MessageSquare,
//   FileBarChart2,
//   LogOut,
// } from "lucide-react";
// import { NavLink, useNavigate } from "react-router-dom";
// import { useSidebar } from "../Context/SidebarContext";
// import Logo from "../Assets/Logo.png";

// export default function AdminSidebar() {
//   const { open, toggleSidebar } = useSidebar();
//   const navigate = useNavigate();

//   const navItems = [
//     { name: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
//     { name: "Student Management", icon: Users, path: "/admin/studentmanagement" },
//     { name: "Faculty Management", icon: UserCheck, path: "/admin/facultymanagement" },
//     { name: "Subject Management", icon: BookOpen, path: "/admin/subjectmanagement" },
//     { name: "Notice Management", icon: Bell, path: "/admin/noticemanagement" },
//     { name: "Fee Management", icon: IndianRupee, path: "/admin/feemanagement" },
//     { name: "Feedback & Complaints", icon: MessageSquare, path: "/admin/feedback&complaints" },
//     { name: "Report Management", icon: FileBarChart2, path: "/admin/reportsmanagement" },
//   ];

//   const handleLogout = () => {
//     localStorage.clear();
//     navigate("/");
//   };

//   return (
//     <aside
//       className={`fixed top-0 left-0 h-screen bg-white z-40
//       transition-all duration-300
//       ${open ? "w-64" : "w-20"}`}
//     >
//       {/* ===== HEADER ===== */}
//       <div className="h-16 flex items-center justify-between px-4 border-b">

//         {/* LOGO */}
//         <div className="flex items-center gap-3">
//           <img src={Logo} alt="Campus Connect" className="w-8 h-8" />
//           {open && (
//             <span className="font-semibold text-gray-800">
//               Campus Connect
//             </span>
//           )}
//         </div>

//         {/* ===== DYNAMIC HAMBURGER ===== */}
//         <button
//           onClick={toggleSidebar}
//           className="relative w-9 h-9 flex flex-col justify-center items-center gap-[6px]
//           rounded-lg hover:bg-gray-100 transition"
//         >
//           {/* Top line */}
//           <span
//             className={`w-6 h-[2px] rounded-full bg-violet-600
//             transition-all duration-300
//             ${open ? "rotate-45 translate-y-[8px]" : ""}`}
//           />

//           {/* Middle line */}
//           <span
//             className={`w-6 h-[2px] rounded-full bg-violet-600
//             transition-all duration-300
//             ${open ? "opacity-0 scale-x-0" : ""}`}
//           />

//           {/* Bottom line */}
//           <span
//             className={`w-6 h-[2px] rounded-full
//             transition-all duration-300
//             ${open
//               ? "-rotate-45 -translate-y-[8px] bg-red-500"
//               : "bg-violet-600"}`}
//           />
//         </button>
//       </div>

//       {/* ===== NAV LINKS ===== */}
//       <nav className="mt-4 flex flex-col gap-1 px-2">
//         {navItems.map(({ name, icon: Icon, path }) => (
//           <NavLink
//             key={name}
//             to={path}
//             className={({ isActive }) =>
//               `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium
//               transition-all
//               ${
//                 isActive
//                   ? "bg-violet-100 text-violet-600"
//                   : "text-gray-600 hover:bg-gray-100"
//               }`
//             }
//           >
//             <Icon size={18} />
//             {open && <span>{name}</span>}
//           </NavLink>
//         ))}
//       </nav>

//       {/* ===== LOGOUT ===== */}
//       <div className="absolute bottom-4 w-full px-2">
//         <button
//           onClick={handleLogout}
//           className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm
//           text-red-600 hover:bg-red-50 w-full transition"
//         >
//           <LogOut size={18} />
//           {open && <span>Logout</span>}
//         </button>
//       </div>
//     </aside>
//   );
// }

import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  Bell,
  IndianRupee,
  MessageSquare,
  FileBarChart2, // For Reports
  Calendar,      // For Timetable
  Building2,     // For Dept
  School,        // For Class
  Settings2,     // For Academic Structure
  LogOut,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSidebar } from "../Context/SidebarContext";
import Logo from "../Assets/Logo.png";

export default function AdminSidebar() {
  const { open, toggleSidebar } = useSidebar();
  const navigate = useNavigate();

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
  { name: "Student Management", icon: Users, path: "/admin/studentmanagement" },
  { name: "Faculty Management", icon: UserCheck, path: "/admin/facultymanagement" },
  { name: "Subject Management", icon: BookOpen, path: "/admin/subjectmanagement" },
  { name: "Internal Marks", icon: FileBarChart2, path: "/admin/internalmarks" },
  { name: "Notice Management", icon: Bell, path: "/admin/noticemanagement" },
  { name: "Fee Management", icon: IndianRupee, path: "/admin/feemanagement" },
  { name: "Feedback & Complaints", icon: MessageSquare, path: "/admin/feedback&complaints" },
  { name: "Report Management", icon: FileBarChart2, path: "/admin/reportsmanagement" },
  { name: "Timetable Management", icon: Calendar, path: "/admin/timetablemanagement" },
  { name: "Dept Management", icon: Building2, path: "/admin/department" },
  { name: "Class Management", icon: School, path: "/admin/class-management" },
  { name: "College Department Management", icon: Settings2, path: "/admin/academic-structure" },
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
              className="w-8 h-8 transition-all"
            />
          )}

          {open && (
            <span className="font-semibold text-gray-800 whitespace-nowrap">
              Campus Connect
            </span>
          )}
        </div>

        {/* ===== HAMBURGER ===== */}
        <button
          onClick={toggleSidebar}
          className="relative w-9 h-9 flex flex-col justify-center items-center gap-[6px]
          rounded-lg hover:bg-gray-100 transition"
        >
          <span
            className={`w-6 h-[2px] rounded-full bg-violet-600
            transition-all duration-300
            ${open ? "rotate-45 translate-y-[8px]" : ""}`}
          />

          <span
            className={`w-6 h-[2px] rounded-full bg-violet-600
            transition-all duration-300
            ${open ? "opacity-0 scale-x-0" : ""}`}
          />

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

      {/* ===== NAV LINKS ===== */}
      <nav className="mt-4 flex flex-col gap-1 px-2">
        {navItems.map(({ name, icon: Icon, path }) => (
          <NavLink
            key={name}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium
              transition-all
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