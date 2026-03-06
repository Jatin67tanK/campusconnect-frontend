// import {
//   MdCheckCircle,
//   MdAssignment,
//   MdFolder,
//   MdNotifications,
// } from "react-icons/md";
// import { useSidebar } from "../Context/SidebarContext";

// /* ================= FACULTY DASHBOARD ================= */

// export default function FacultyDashboard() {
//   const { open } = useSidebar();

//   const cards = [
//     {
//       title: "Attendance",
//       sub: "Mark / View Attendance",
//       icon: MdCheckCircle,
//       color: "blue",
//     },
//     {
//       title: "Assignments",
//       sub: "Manage Assignments",
//       icon: MdAssignment,
//       color: "violet",
//     },
//     {
//       title: "Study Material",
//       sub: "Upload Study Material",
//       icon: MdFolder,
//       color: "emerald",
//     },
//     {
//       title: "Notices",
//       sub: "View Notices",
//       icon: MdNotifications,
//       color: "amber",
//     },
//   ];

//   return (
//     <div className="min-h-screen bg-gray-50 overflow-x-hidden">
//       {/* ================= HEADER ================= */}
//       <header
//         className={`fixed top-0 right-0 h-16 bg-white border-b
//         transition-all duration-300 z-30
//         ${open ? "left-64" : "left-20"}`}
//       >
//         <div className="h-full px-8 flex items-center">
//           <div>
//             <h1 className="text-xl font-bold text-gray-900">
//               Faculty Dashboard
//             </h1>
//             <p className="text-sm text-gray-500 hidden sm:block">
//               Overview of your teaching activities
//             </p>
//           </div>
//         </div>
//       </header>

//       {/* ================= MAIN ================= */}
//       <main
//         className={`pt-24 px-6 pb-10 transition-all duration-300
//         ${open ? "ml-64" : "ml-20"}`}
//       >
//         {/* ===== DASHBOARD CARDS ===== */}
//         <div
//           className={`
//             grid gap-6
//             sm:grid-cols-2
//             ${
//               open
//                 ? "lg:grid-cols-3 xl:grid-cols-4"
//                 : "md:grid-cols-3 lg:grid-cols-4"
//             }
//           `}
//         >
//           {cards.map((c) => (
//             <FacultyCard key={c.title} {...c} />
//           ))}
//         </div>

//         {/* ===== FOOTER ===== */}
//         <p className="text-center text-gray-400 mt-20 text-sm">
//           © 2024 CampusConnect. All rights reserved.
//         </p>
//       </main>
//     </div>
//   );
// }

// /* ================= FACULTY CARD ================= */

// function FacultyCard({ title, sub, icon: Icon, color }) {
//   const colorMap = {
//     blue: "bg-blue-100 text-blue-600",
//     violet: "bg-violet-100 text-violet-600",
//     emerald: "bg-emerald-100 text-emerald-600",
//     amber: "bg-amber-100 text-amber-600",
//   };

//   return (
//     <div
//       className="bg-white border rounded-2xl p-6
//       shadow-sm hover:shadow-md
//       transition-all duration-200 cursor-pointer"
//     >
//       <div
//         className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 ${colorMap[color]}`}
//       >
//         <Icon size={22} />
//       </div>

//       <h3 className="font-semibold text-lg text-gray-900">
//         {title}
//       </h3>

//       <p className="text-gray-500 text-sm mt-1">
//         {sub}
//       </p>
//     </div>
//   );
// }
import {
  MdCheckCircle,
  MdAssignment,
  MdFolder,
  MdNotifications,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";

/* ================= FACULTY DASHBOARD ================= */

export default function FacultyDashboard() {
  const { open } = useSidebar();

  const cards = [
    {
      title: "Attendance",
      sub: "Mark / View Attendance",
      desc: "Track daily student attendance and review historical records.",
      icon: MdCheckCircle,
      color: "blue",
    },
    {
      title: "Assignments",
      sub: "Manage Assignments",
      desc: "Create, update, and evaluate student assignments efficiently.",
      icon: MdAssignment,
      color: "violet",
    },
    {
      title: "Study Material",
      sub: "Upload Study Material",
      desc: "Share notes, PDFs, and learning resources with students.",
      icon: MdFolder,
      color: "emerald",
    },
    {
      title: "Notices",
      sub: "View Notices",
      desc: "Post announcements and keep students informed in real time.",
      icon: MdNotifications,
      color: "amber",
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
        <div className="h-full px-8 flex items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Faculty Dashboard
            </h1>
            <p className="text-sm text-gray-500 hidden sm:block">
              Overview of your teaching activities
            </p>
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 px-6 pb-12 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        {/* ===== DASHBOARD CARDS ===== */}
        <div
          className={`
            grid gap-8
            sm:grid-cols-2
            ${
              open
                ? "lg:grid-cols-3 xl:grid-cols-4"
                : "md:grid-cols-3 lg:grid-cols-4"
            }
          `}
        >
          {cards.map((c) => (
            <FacultyCard key={c.title} {...c} />
          ))}
        </div>

        {/* ===== FOOTER ===== */}
        <p className="text-center text-gray-400 mt-24 text-sm">
        </p>
      </main>
    </div>
  );
}

/* ================= FACULTY CARD ================= */

function FacultyCard({ title, sub, desc, icon: Icon, color }) {
  const colorMap = {
    blue: "bg-blue-100 text-blue-600",
    violet: "bg-violet-100 text-violet-600",
    emerald: "bg-emerald-100 text-emerald-600",
    amber: "bg-amber-100 text-amber-600",
  };

  return (
    <div
      className="
        bg-white border rounded-2xl p-7
        min-h-[220px]
        flex flex-col justify-between
        shadow-sm hover:shadow-lg
        hover:-translate-y-1
        transition-all duration-300
        cursor-pointer
      "
    >
      {/* TOP */}
      <div>
        <div
          className={`w-14 h-14 rounded-xl flex items-center justify-center mb-5 ${colorMap[color]}`}
        >
          <Icon size={24} />
        </div>

        <h3 className="font-semibold text-lg text-gray-900">
          {title}
        </h3>

        <p className="text-gray-500 text-sm mt-1">
          {sub}
        </p>

        <p className="text-gray-400 text-sm mt-3 leading-relaxed">
          {desc}
        </p>
      </div>

      {/* BOTTOM CTA */}
      <div className="mt-6">
        <span className="text-sm font-medium text-blue-600">
          Open →
        </span>
      </div>
    </div>
  );
}