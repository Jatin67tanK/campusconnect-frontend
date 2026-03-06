// import { useSidebar } from "../Context/SidebarContext";

// /* ================= STUDENT TIMETABLE ================= */

// export default function StudentTimetable() {
//   const { open } = useSidebar();

//   const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

//   const rows = [
//     { label: "Extra Lecture", data: {} },

//     {
//       label: "Lecture-I",
//       data: {
//         Monday: {
//           title: "DATA ANALYTICS - PYTHON USING PYTHAN[TH]",
//           faculty: "Dr. Priti Tailor",
//         },
//         Tuesday: {
//           title: "DATA ANALYTICS - PYTHON USING PYTHAN[PR]",
//           faculty: "Dr. Priti Tailor",
//         },
//         Wednesday: {
//           title: "AEC (PIPS)",
//           faculty: "Saurabh Trivedi",
//         },
//         Thursday: {
//           title: "DATA ANALYTICS - PYTHON USING PYTHAN[PR]",
//           faculty: "Dr. Priti Tailor",
//         },
//         Friday: {
//           title: "E-COMMERCE AND CYBER SECURITY",
//           faculty: "Dr. Jaimin Shukla",
//         },
//       },
//     },

//     {
//       label: "Lecture-II",
//       data: {
//         Monday: {
//           title: "E-COMMERCE AND CYBER SECURITY",
//           faculty: "Dr. Jaimin Shukla",
//         },
//         Tuesday: {
//           title: "FULL STACK DEVELOPMENT[PR]",
//           faculty: "Sanskriti Ramani",
//         },
//         Wednesday: {
//           title: "FULL STACK DEVELOPMENT[TH]",
//           faculty: "Sanskriti Ramani",
//         },
//         Thursday: {
//           title: "DATA ANALYTICS - PYTHON USING PYTHAN[PR]",
//           faculty: "Dr. Priti Tailor",
//         },
//         Friday: {
//           title: "AEC (PIPS)",
//           faculty: "Saurabh Trivedi",
//         },
//       },
//     },

//     {
//       label: "Lecture-III",
//       data: {
//         Monday: {
//           title: "E-COMMERCE AND CYBER SECURITY",
//           faculty: "Dr. Jaimin Shukla",
//         },
//         Tuesday: {
//           title: "FULL STACK DEVELOPMENT[TH]",
//           faculty: "Sanskriti Ramani",
//         },
//         Wednesday: {
//           title: "FULL STACK DEVELOPMENT[PR]",
//           faculty: "Sanskriti Ramani",
//         },
//         Thursday: {
//           title: "FULL STACK DEVELOPMENT[TH]",
//           faculty: "Sanskriti Ramani",
//         },
//         Friday: {
//           title: "DATA ANALYTICS - PYTHON USING PYTHAN[TH]",
//           faculty: "Dr. Priti Tailor",
//         },
//       },
//     },

//     { label: "Lecture-IV", data: {} },
//     { label: "Lecture-V", data: {} },
//     { label: "Lecture-VI", data: {} },
//     { label: "Lecture-VII", data: {} },
//     { label: "Lecture-VIII", data: {} },
//     { label: "Remedial", data: {} },
//   ];

//   return (
//     <div className="min-h-screen bg-gray-50 overflow-x-hidden">
//       {/* ================= HEADER ================= */}
//       <header
//         className={`fixed top-0 right-0 h-16 bg-white border-b
//         transition-all duration-300 z-30
//         ${open ? "left-64" : "left-20"}`}
//       >
//         <div className="h-full px-8 flex items-center justify-between">
//           <div>
//             <h1 className="text-xl font-bold text-gray-900">
//               Student Timetable
//             </h1>
//             <p className="text-sm text-gray-500">
//               Weekly Schedule: Monday - Saturday
//             </p>
//           </div>

//           <div className="hidden md:flex items-center gap-3">
//             <div className="text-right">
//               <p className="text-sm font-semibold text-gray-800">
//                 Sanskriti Ramani
//               </p>
//               <p className="text-xs text-gray-500">
//                 B.Tech CS • Sem 6
//               </p>
//             </div>

//             <img
//               src="https://i.pravatar.cc/40?img=32"
//               alt="Student"
//               className="w-9 h-9 rounded-full object-cover"
//             />
//           </div>
//         </div>
//       </header>

//       {/* ================= MAIN ================= */}
//       <main
//         className={`pt-24 px-6 pb-16 transition-all duration-300
//         ${open ? "ml-64" : "ml-20"}`}
//       >
//         <div className="bg-white border rounded-2xl overflow-x-auto">
//           <table className="w-full text-sm">
//             {/* ===== TABLE HEADER ===== */}
//             <thead>
//               <tr className="bg-gray-50 text-gray-700 border-b">
//                 <th className="px-6 py-4 text-left font-semibold border-r">
//                   Lecture
//                 </th>
//                 {days.map((d) => (
//                   <th
//                     key={d}
//                     className="px-6 py-4 text-center font-semibold border-r"
//                   >
//                     {d}
//                   </th>
//                 ))}
//               </tr>
//             </thead>

//             {/* ===== TABLE BODY ===== */}
//             <tbody>
//               {rows.map((row, i) => (
//                 <tr key={i} className="border-t">
//                   {/* Lecture label */}
//                   <td className="px-6 py-6 border-r text-gray-600 font-medium w-[140px]">
//                     {row.label}
//                   </td>

//                   {/* Day cells */}
//                   {days.map((day) => {
//                     const cell = row.data[day];

//                     return (
//                       <td
//                         key={day}
//                         className="px-4 py-6 border-r align-top text-center min-h-[110px]"
//                       >
//                         {cell && (
//                           <div className="space-y-1">
//                             <p className="font-semibold text-gray-900 text-xs leading-snug">
//                               {cell.title}
//                             </p>
//                             <p className="text-[11px] text-gray-500">
//                               {cell.faculty}
//                             </p>
//                           </div>
//                         )}
//                       </td>
//                     );
//                   })}
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>

//         {/* ===== FOOTER ===== */}
//         <p className="text-center text-gray-400 mt-10 text-sm">
//           © 2024 CampusConnect University System. All rights reserved.
//         </p>
//       </main>
//     </div>
//   );
// }
import React from "react";

export default function MyTimetable() {
  const timetable = [
    {
      time: "09:00 - 10:00",
      monday: { subject: "Computer Science", faculty: "Dr. Smith", room: "Lab 101" },
      tuesday: { subject: "Mathematics", faculty: "Prof. Jones", room: "Room 204" },
      wednesday: { subject: "Physics", faculty: "Dr. Brown", room: "Lecture Hall A" },
      thursday: { subject: "Computer Science", faculty: "Dr. Smith", room: "Lab 101" },
      friday: { subject: "Mathematics", faculty: "Prof. Jones", room: "Room 204" },
    },
    {
      time: "10:00 - 11:00",
      monday: { subject: "Data Structures", faculty: "Prof. Alan", room: "Room 305" },
      tuesday: { subject: "Economics", faculty: "Dr. White", room: "Room 102" },
      wednesday: { subject: "Data Structures", faculty: "Prof. Alan", room: "Room 305" },
      thursday: { subject: "Economics", faculty: "Dr. White", room: "Room 102" },
      friday: { subject: "Physics", faculty: "Dr. Brown", room: "Lecture Hall A" },
    },
    {
      time: "11:00 - 12:00",
      lunch: true,
    },
    {
      time: "12:00 - 13:00",
      monday: { subject: "AI Ethics", faculty: "Dr. Green", room: "Online Sync" },
      tuesday: { subject: "Software Eng.", faculty: "Prof. Lee", room: "Room 401" },
      wednesday: { subject: "AI Ethics", faculty: "Dr. Green", room: "Online Sync" },
      thursday: { subject: "Software Eng.", faculty: "Prof. Lee", room: "Room 401" },
      friday: { subject: "Workshop", faculty: "Staff", room: "Tech Center" },
    },
    {
      time: "13:00 - 14:00",
      monday: { subject: "Calculus II", faculty: "Dr. Gray", room: "Room 202" },
      tuesday: { subject: "Operating Systems", faculty: "Prof. Tan", room: "Lab 2" },
      wednesday: { subject: "Calculus II", faculty: "Dr. Gray", room: "Room 202" },
      thursday: { subject: "Operating Systems", faculty: "Prof. Tan", room: "Lab 2" },
      friday: { subject: "Seminar", faculty: "Dr. Kim", room: "Auditorium" },
    },
  ];

  const renderCell = (data) => {
    if (!data) return null;

    return (
      <div className="space-y-1">
        <div className="font-medium text-gray-800">{data.subject}</div>
        <div className="text-xs text-gray-500">{data.faculty}</div>
        <div className="text-xs text-blue-600">{data.room}</div>
      </div>
    );
  };

  return (
    <div className="bg-gray-50 min-h-screen p-6">

      <div className="bg-white rounded-xl border shadow-sm p-6 space-y-6">

        {/* HEADER */}
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            My Timetable
          </h1>
          <p className="text-sm text-blue-600">
            Weekly academic schedule for Semester 1, 2024
          </p>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">

            <thead>
              <tr className="text-gray-500 border-b">
                <th className="th">TIME SLOT</th>
                <th className="th">MONDAY</th>
                <th className="th">TUESDAY</th>
                <th className="th">WEDNESDAY</th>
                <th className="th">THURSDAY</th>
                <th className="th">FRIDAY</th>
              </tr>
            </thead>

            <tbody>
              {timetable.map((row, index) => (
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
                    <td className="td">{renderCell(row.monday)}</td>
                    <td className="td">{renderCell(row.tuesday)}</td>
                    <td className="td">{renderCell(row.wednesday)}</td>
                    <td className="td">{renderCell(row.thursday)}</td>
                    <td className="td">{renderCell(row.friday)}</td>
                  </tr>
                )
              ))}
            </tbody>

          </table>
        </div>

        {/* FOOTER */}
        <div className="flex justify-between text-xs text-gray-400 pt-3">
          <div>Classes may be subject to change. Last updated: Sep 12, 2024</div>
          <div>Total Weekly Hours: 18h • Credits Enrolled: 15</div>
        </div>

      </div>
    </div>
  );
}