// import { useSidebar } from "../Context/SidebarContext";

// /* ================= FACULTY TIMETABLE ================= */

// export default function Timetable() {
//   const { open } = useSidebar();

//   const days = [
//     "Sunday",
//     "Monday",
//     "Tuesday",
//     "Wednesday",
//     "Thursday",
//     "Friday",
//     "Saturday",
//   ];

//   const rows = [
//     { lecture: "Extra Lecture", data: {} },
//     {
//       lecture: "Lecture-I",
//       data: {
//         Monday: { title: "Data Structures", type: "TH" },
//         Tuesday: { title: "Op. Systems", type: "PR" },
//         Thursday: { title: "Computer Ntwrk", type: "TH" },
//       },
//     },
//     {
//       lecture: "Lecture-II",
//       data: {
//         Monday: { title: "Data Structures", type: "PY" },
//         Wednesday: { title: "Database Sys", type: "TH" },
//         Friday: { title: "Software Eng.", type: "TH" },
//       },
//     },
//     {
//       lecture: "Lecture-III",
//       data: {
//         Tuesday: { title: "Algorithms", type: "TH" },
//         Thursday: { title: "Algorithms", type: "PIPS" },
//       },
//     },
//     {
//       lecture: "Lecture-IV",
//       data: {
//         Wednesday: { title: "Database Sys", type: "PR" },
//       },
//     },
//     {
//       lecture: "Lecture-V",
//       data: {
//         Monday: { title: "Web Dev", type: "TH" },
//         Friday: { title: "Computer Ntwrk", type: "PR" },
//       },
//     },
//     {
//       lecture: "Lecture-VI",
//       data: {
//         Tuesday: { title: "Op. Systems", type: "TH" },
//       },
//     },
//     {
//       lecture: "Lecture-VII",
//       data: {
//         Wednesday: { title: "Web Dev", type: "PR" },
//       },
//     },
//     { lecture: "Lecture-VIII", data: {} },
//     { lecture: "Remedial", data: {} },
//   ];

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
//               Timetable
//             </h1>
//             <p className="text-sm text-gray-500 hidden sm:block">
//               My teaching schedule
//             </p>
//           </div>
//         </div>
//       </header>

//       {/* ================= MAIN ================= */}
      // <main
      //   className={`pt-24 px-6 pb-14 transition-all duration-300
      //   ${open ? "ml-64" : "ml-20"}`}
      // >
//         {/* ===== CENTERED CONTENT ===== */}
//         <div className="max-w-[1400px] mx-auto w-full">
//           {/* ================= TABLE CARD ================= */}
//           <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="w-full text-sm">
//                 {/* HEADER */}
//                 <thead>
//                   <tr className="bg-gray-50 text-gray-700">
//                     <th className="px-6 py-4 text-left font-semibold border-r sticky left-0 bg-gray-50 z-10">
//                       Lecture
//                     </th>
//                     {days.map((d) => (
//                       <th
//                         key={d}
//                         className="px-6 py-4 text-center font-semibold border-r whitespace-nowrap"
//                       >
//                         {d}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>

//                 {/* BODY */}
//                 <tbody>
//                   {rows.map((row, idx) => (
//                     <tr key={idx} className="border-t">
//                       {/* LECTURE NAME */}
//                       <td className="px-6 py-8 border-r text-gray-600 font-semibold w-[150px] sticky left-0 bg-white">
//                         {row.lecture}
//                       </td>

//                       {/* DAY CELLS */}
//                       {days.map((day) => {
//                         const item = row.data[day];

//                         return (
//                           <td
//                             key={day}
//                             className="border-r px-4 py-6 text-center align-middle h-[110px]"
//                           >
//                             {item && (
//                               <div className="space-y-1">
//                                 <p className="font-semibold text-gray-900">
//                                   {item.title}
//                                 </p>

//                                 <p className="text-[11px] text-gray-500">
//                                   ({item.type})
//                                 </p>

//                                 <p className="text-[10px] text-gray-400 mt-1 leading-tight">
//                                   PROF. SARAH
//                                   <br />
//                                   JOHNSON
//                                 </p>
//                               </div>
//                             )}
//                           </td>
//                         );
//                       })}
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* ================= FOOTER ================= */}
//           <p className="text-center text-gray-400 mt-16 text-sm">
//             © 2024 CampusConnect University Management System. All rights reserved.
//           </p>
//         </div>
//       </main>
//     </div>
//   );
// }
import React from "react";
import { useSidebar } from "../Context/SidebarContext";

export default function MyTeachingTimetable() {
   const { open } = useSidebar();
  const slots = [
    {
      time: "09:00 - 10:00",
      monday: { subject: "Advanced Algorithms", code: "CS-401 • Sem VI", room: "Room 302", color: "blue" },
      wednesday: { subject: "Discrete Math", code: "CS-201 • Sem III", room: "Lab 1", color: "yellow" },
      friday: { subject: "Advanced Algorithms", code: "CS-401 • Sem VI", room: "Room 302", color: "blue" },
    },
    {
      time: "10:00 - 11:00",
      tuesday: { subject: "Theory of Computation", code: "CS-402 • Sem IV", room: "Room 105", color: "green" },
      thursday: { subject: "Discrete Math", code: "CS-201 • Sem III", room: "Lab 1", color: "yellow" },
    },
    {
      time: "11:00 - 12:00",
      monday: { subject: "Data Structures", code: "CS-202 • Sem II", room: "Room 201", color: "indigo" },
      tuesday: { subject: "Data Structures", code: "CS-202 • Sem II", room: "Room 201", color: "indigo" },
      friday: { subject: "Data Structures", code: "CS-202 • Sem II", room: "Room 201", color: "indigo" },
    },
    {
      time: "12:00 - 01:00",
      lunch: true,
    },
    {
      time: "01:00 - 02:00",
      wednesday: { subject: "Machine Learning", code: "CS-501 • Sem VIII", room: "Lab 4", color: "red" },
      thursday: { subject: "Machine Learning", code: "CS-501 • Sem VIII", room: "Lab 4", color: "red" },
    },
    {
      time: "02:00 - 03:00",
      monday: { subject: "Database Systems", code: "CS-401 • Sem IV", room: "Room 101", color: "purple" },
      wednesday: { subject: "Database Systems", code: "CS-401 • Sem IV", room: "Room 102", color: "purple" },
    },
  ];

  const renderCard = (data) => {
    if (!data) return null;

    const colorMap = {
      blue: "border-blue-500 text-blue-600",
      yellow: "border-yellow-500 text-yellow-600",
      green: "border-green-500 text-green-600",
      indigo: "border-indigo-500 text-indigo-600",
      red: "border-red-500 text-red-600",
      purple: "border-purple-500 text-purple-600",
    };

    return (
      <div className={`subject-card ${colorMap[data.color]}`}>
        <div className="font-medium text-gray-800">
          {data.subject}
        </div>
        <div className="text-xs text-gray-500">
          {data.code}
        </div>
        <div className="text-xs font-medium">
          {data.room}
        </div>
      </div>
    );
  };

  return (
    <main
        className={`pt-24 px-6 pb-14 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
      <div className="p-6">

        <div className="bg-white rounded-xl border shadow-sm p-6 space-y-6">

          {/* HEADER */}
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">
              My Teaching Timetable
            </h1>
            <p className="text-sm text-blue-600">
              Academic Year 2023–24 • Semester II
            </p>
          </div>

          {/* TIMETABLE GRID */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">

              <thead>
                <tr className="text-gray-500 border-b bg-gray-50">
                  <th className="th">TIME SLOT</th>
                  <th className="th">MONDAY</th>
                  <th className="th">TUESDAY</th>
                  <th className="th">WEDNESDAY</th>
                  <th className="th">THURSDAY</th>
                  <th className="th">FRIDAY</th>
                </tr>
              </thead>

              <tbody>
                {slots.map((row, index) => (
                  row.lunch ? (
                    <tr key={index} className="bg-blue-50">
                      <td className="td font-medium text-blue-600">
                        {row.time}
                      </td>
                      <td colSpan="5" className="td text-center text-blue-600 font-medium">
                        LUNCH BREAK
                      </td>
                    </tr>
                  ) : (
                    <tr key={index} className="border-b hover:bg-gray-50">

                      <td className="td font-medium text-gray-700">
                        {row.time}
                      </td>

                      <td className="td">{renderCard(row.monday)}</td>
                      <td className="td">{renderCard(row.tuesday)}</td>
                      <td className="td">{renderCard(row.wednesday)}</td>
                      <td className="td">{renderCard(row.thursday)}</td>
                      <td className="td">{renderCard(row.friday)}</td>

                    </tr>
                  )
                ))}
              </tbody>

            </table>
          </div>

          {/* FOOTER */}
          <div className="flex justify-between text-xs text-gray-400 pt-3">
            <div>Timetable is read-only. Contact Department Head for schedule changes.</div>
            <div>Last updated: Oct 24, 2023</div>
          </div>

        </div>
      </div>
    </main>
  );
}