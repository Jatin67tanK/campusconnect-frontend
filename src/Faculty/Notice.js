// import { useState } from "react";
// import { MdChevronRight } from "react-icons/md";
// import { useSidebar } from "../Context/SidebarContext";

// /* ================= FACULTY NOTICE ================= */

// export default function Notice() {
//   const { open } = useSidebar();
//   const [openId, setOpenId] = useState(null);

//   const notices = [
//     {
//       id: 1,
//       title: "Semester End Examination Schedule Released",
//       date: "Oct 24, 2023",
//       desc:
//         "The final examination schedule for the Fall 2023 semester has been officially released. All faculty members are requested to review the invigilation duties assigned to them. Please report any conflicts to the examination cell immediately.",
//       author: "Admin",
//       dept: "AD",
//     },
//     {
//       id: 2,
//       title: "Faculty Meeting: Department Strategy",
//       date: "Oct 20, 2023",
//       desc:
//         "Mandatory attendance required for the upcoming strategy meeting regarding the new curriculum implementation. The meeting will be held in Conference Room A at 10:00 AM. Agenda items include workload distribution and lab infrastructure planning.",
//       author: "Admin",
//       dept: "AD",
//     },
//     {
//       id: 3,
//       title: "Campus Maintenance Alert: Power Outage",
//       date: "Oct 15, 2023",
//       desc:
//         "Please be advised that a scheduled power maintenance is planned for Block B this coming Saturday from 9 AM to 2 PM. Ensure all sensitive lab equipment is turned off before Friday evening. The server backup system will remain active.",
//       author: "Facilities Mgmt",
//       dept: "FM",
//     },
//     {
//       id: 4,
//       title: "Annual Research Symposium – Call for Papers",
//       date: "Oct 10, 2023",
//       desc:
//         "Submissions are now open for the Annual Research Symposium. We invite faculty to submit their abstracts by November 15th. This year’s theme focuses on 'Sustainable Technology in Education' and interdisciplinary innovation.",
//       author: "Research Comm.",
//       dept: "RC",
//     },
//     {
//       id: 5,
//       title: "Updated HR Policies on Remote Work",
//       date: "Oct 05, 2023",
//       desc:
//         "The Human Resources department has updated the remote work policy for the upcoming academic year. Faculty members are requested to review the revised guidelines and submit their preferred work schedule preferences.",
//       author: "HR Dept",
//       dept: "HR",
//     },
//   ];

//   const toggle = (id) => {
//     setOpenId(openId === id ? null : id);
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 overflow-x-hidden">
//       {/* ================= HEADER ================= */}
//       <header
//         className={`fixed top-0 right-0 h-16 bg-white border-b
//         transition-all duration-300 z-30
//         ${open ? "left-64" : "left-20"}`}
//       >
//         <div className="h-full px-6 flex items-center">
//           <div>
//             <h1 className="text-xl font-bold text-gray-900">
//               Notices
//             </h1>
//             <p className="text-sm text-gray-500 hidden sm:block">
//               Official announcements from administration
//             </p>
//           </div>
//         </div>
//       </header>

//       {/* ================= MAIN ================= */}
//       <main
//         className={`pt-24 px-6 pb-14 transition-all duration-300
//         ${open ? "ml-64" : "ml-20"}`}
//       >
//         {/* ===== CENTERED CONTENT ===== */}
//         <div className="max-w-[1200px] mx-auto w-full">
//           {/* ================= NOTICE LIST ================= */}
//           <div className="space-y-6">
//             {notices.map((n) => {
//               const expanded = openId === n.id;

//               return (
//                 <div
//                   key={n.id}
//                   onClick={() => toggle(n.id)}
//                   className="bg-white border rounded-2xl p-6 shadow-sm
//                   hover:shadow-md transition cursor-pointer"
//                 >
//                   {/* TOP ROW */}
//                   <div className="flex justify-between items-start mb-2">
//                     <h3 className="text-lg font-semibold text-gray-900 pr-6">
//                       {n.title}
//                     </h3>

//                     <div className="flex items-center gap-3 shrink-0">
//                       <span className="text-xs bg-gray-100 px-3 py-1 rounded-md text-gray-600 font-medium">
//                         {n.date}
//                       </span>

//                       <MdChevronRight
//                         size={20}
//                         className={`text-gray-400 transition-transform duration-200 ${
//                           expanded ? "rotate-90" : ""
//                         }`}
//                       />
//                     </div>
//                   </div>

//                   {/* DESCRIPTION */}
//                   <p
//                     className={`text-gray-600 text-sm leading-relaxed ${
//                       expanded ? "" : "line-clamp-2"
//                     }`}
//                   >
//                     {n.desc}
//                   </p>

//                   {/* FOOTER */}
//                   <div className="flex items-center gap-3 mt-4">
//                     <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-600">
//                       {n.dept}
//                     </div>

//                     <span className="text-sm text-gray-500">
//                       Posted by: {n.author}
//                     </span>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>

//           {/* ================= FOOTER ================= */}
//           <p className="text-center text-gray-400 mt-16 text-sm">
//             © 2024 CampusConnect. All rights reserved.
//           </p>
//         </div>
//       </main>
//     </div>
//   );
// }
import { useSidebar } from "../Context/SidebarContext";

export default function Notices() {
  const { open } = useSidebar();

  const notices = [
    {
      title: "Semester End Examination Schedule Released",
      desc: "The final examination schedule for the Fall 2023 semester has been officially released. All faculty members are requested to review the invigilation duties assigned to them. Please report any conflicts to the examination cell immediately.",
      date: "Oct 24, 2023",
      author: "Admin",
    },
    {
      title: "Faculty Meeting: Department Strategy",
      desc: "Mandatory attendance required for the upcoming strategy meeting regarding the new curriculum implementation. The meeting will be held in Conference Room A at 10:00 AM.",
      date: "Oct 20, 2023",
      author: "Admin",
    },
    {
      title: "Campus Maintenance Alert: Power Outage",
      desc: "Please be advised that scheduled power maintenance is planned for Block B this Saturday from 9 AM to 2 PM. Ensure all sensitive lab equipment is turned off before Friday evening.",
      date: "Oct 15, 2023",
      author: "Facilities Mgmt",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc]">

      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b z-30
        transition-all duration-300
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-10 flex items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Notices
            </h1>
            <p className="text-sm text-gray-500">
              Official announcements from administration
            </p>
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        {/* ⭐ FULL WIDTH WITH BETTER SIDE BALANCE */}
        <div className="w-full px-10 pb-16 space-y-7">

          {notices.map((n, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border shadow-sm
              px-12 py-9 transition hover:shadow-md"
            >
              {/* ===== TOP ROW ===== */}
              <div className="flex justify-between items-start mb-5">

                <h2 className="text-lg font-semibold text-gray-900">
                  {n.title}
                </h2>

                <div className="text-sm bg-gray-100 px-4 py-1.5 rounded-lg text-gray-600">
                  {n.date}
                </div>
              </div>

              {/* ===== DESCRIPTION ===== */}
              <p className="text-gray-600 text-sm leading-relaxed max-w-[95%]">
                {n.desc}
              </p>

              {/* ===== FOOTER ===== */}
              <div className="flex items-center gap-3 mt-6">

                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-500">
                  {n.author.substring(0, 2)}
                </div>

                <p className="text-sm text-gray-500">
                  Posted by:{" "}
                  <span className="font-medium text-gray-700">
                    {n.author}
                  </span>
                </p>
              </div>
            </div>
          ))}

        </div>
      </main>
    </div>
  );
}