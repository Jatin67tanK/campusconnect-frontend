// import {
//   MdCode,
//   MdList,
//   MdComputer,
//   MdLanguage,
//   MdScience
// } from "react-icons/md";

// export default function Subjects() {
//   const subjects = [
//     {
//       title: "Data Structures & Algorithms",
//       code: "CS201",
//       type: "THEORY",
//       program: "B.Tech CS",
//       semester: "III",
//       section: "A",
//       year: "2023-24",
//       color: "bg-blue-500",
//       chip: "bg-blue-100 text-blue-600",
//       iconBg: "bg-blue-100 text-blue-600",
//       icon: <MdCode size={22} />,
//     },
//     {
//       title: "DBMS Lab",
//       code: "CS205L",
//       type: "PRACTICAL",
//       program: "B.Tech CS",
//       semester: "III",
//       section: "B",
//       year: "2023-24",
//       color: "bg-orange-500",
//       chip: "bg-orange-100 text-orange-600",
//       iconBg: "bg-orange-100 text-orange-600",
//       icon: <MdList size={22} />,
//     },
//     {
//       title: "Operating Systems",
//       code: "CS204",
//       type: "THEORY",
//       program: "B.Tech IT",
//       semester: "IV",
//       section: "A",
//       year: "2023-24",
//       color: "bg-purple-500",
//       chip: "bg-purple-100 text-purple-600",
//       iconBg: "bg-purple-100 text-purple-600",
//       icon: <MdComputer size={22} />,
//     },
//     {
//       title: "Web Technologies",
//       code: "CS302",
//       type: "THEORY",
//       program: "B.Tech CS",
//       semester: "V",
//       section: "C",
//       year: "2023-24",
//       color: "bg-blue-500",
//       chip: "bg-blue-100 text-blue-600",
//       iconBg: "bg-blue-100 text-blue-600",
//       icon: <MdLanguage size={22} />,
//     },
//     {
//       title: "Advanced Physics Lab",
//       code: "PH102L",
//       type: "LAB",
//       program: "B.Tech First Year",
//       semester: "I",
//       section: "D",
//       year: "2023-24",
//       color: "bg-teal-500",
//       chip: "bg-teal-100 text-teal-600",
//       iconBg: "bg-teal-100 text-teal-600",
//       icon: <MdScience size={22} />,
//     },
//   ];

//   return (
//     <div>
//       <h1 className="text-4xl font-bold text-gray-900">
//         My Subjects
//       </h1>

//       <p className="text-gray-500 mt-2 mb-8">
//         Subjects assigned to you for the current academic term
//       </p>

//       <div className="grid grid-cols-3 gap-7">
//         {subjects.map((s, i) => (
//           <div
//             key={i}
//             className="bg-white rounded-2xl border shadow-sm overflow-hidden"
//           >
//             <div className={`h-2 ${s.color}`} />

//             <div className="p-6">
//               <div className="flex justify-between items-start mb-4">
//                 <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.iconBg}`}>
//                   {s.icon}
//                 </div>

//                 <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
//                   ACTIVE
//                 </span>
//               </div>

//               <h3 className="font-bold text-lg mb-2 leading-snug">
//                 {s.title}
//               </h3>

//               <div className="flex gap-2 mb-5">
//                 <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
//                   {s.code}
//                 </span>

//                 <span className={`text-xs px-2 py-1 rounded font-semibold ${s.chip}`}>
//                   {s.type}
//                 </span>
//               </div>

//               <div className="border-t pt-4 text-sm">
//                 <div className="grid grid-cols-2 gap-y-3">
//                   <div>
//                     <p className="text-gray-400 text-xs uppercase">Program</p>
//                     <p className="font-semibold">{s.program}</p>
//                   </div>

//                   <div>
//                     <p className="text-gray-400 text-xs uppercase">Semester</p>
//                     <p className="font-semibold">{s.semester}</p>
//                   </div>

//                   <div>
//                     <p className="text-gray-400 text-xs uppercase">Section</p>
//                     <p className="font-semibold">{s.section}</p>
//                   </div>

//                   <div>
//                     <p className="text-gray-400 text-xs uppercase">Year</p>
//                     <p className="font-semibold">{s.year}</p>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>

//       <p className="text-center text-gray-400 mt-14 text-sm">
//         © 2024 CampusConnect. All rights reserved.
//       </p>
//     </div>
//   );
// }
import {
  MdCode,
  MdList,
  MdComputer,
  MdLanguage,
  MdScience,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";

/* ================= FACULTY SUBJECTS ================= */

export default function Subjects() {
  const { open } = useSidebar();

  const subjects = [
    {
      title: "Data Structures & Algorithms",
      code: "CS201",
      type: "THEORY",
      program: "B.Tech CS",
      semester: "III",
      section: "A",
      year: "2023-24",
      color: "bg-blue-500",
      chip: "bg-blue-100 text-blue-600",
      iconBg: "bg-blue-100 text-blue-600",
      icon: <MdCode size={22} />,
    },
    {
      title: "DBMS Lab",
      code: "CS205L",
      type: "PRACTICAL",
      program: "B.Tech CS",
      semester: "III",
      section: "B",
      year: "2023-24",
      color: "bg-orange-500",
      chip: "bg-orange-100 text-orange-600",
      iconBg: "bg-orange-100 text-orange-600",
      icon: <MdList size={22} />,
    },
    {
      title: "Operating Systems",
      code: "CS204",
      type: "THEORY",
      program: "B.Tech IT",
      semester: "IV",
      section: "A",
      year: "2023-24",
      color: "bg-purple-500",
      chip: "bg-purple-100 text-purple-600",
      iconBg: "bg-purple-100 text-purple-600",
      icon: <MdComputer size={22} />,
    },
    {
      title: "Web Technologies",
      code: "CS302",
      type: "THEORY",
      program: "B.Tech CS",
      semester: "V",
      section: "C",
      year: "2023-24",
      color: "bg-blue-500",
      chip: "bg-blue-100 text-blue-600",
      iconBg: "bg-blue-100 text-blue-600",
      icon: <MdLanguage size={22} />,
    },
    {
      title: "Advanced Physics Lab",
      code: "PH102L",
      type: "LAB",
      program: "B.Tech First Year",
      semester: "I",
      section: "D",
      year: "2023-24",
      color: "bg-teal-500",
      chip: "bg-teal-100 text-teal-600",
      iconBg: "bg-teal-100 text-teal-600",
      icon: <MdScience size={22} />,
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
        <div className="h-full px-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              My Subjects
            </h1>
            <p className="text-sm text-gray-500 hidden sm:block">
              Subjects assigned to you for the current academic term
            </p>
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 px-6 pb-14 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        {/* ===== CENTERED CONTENT (NO EMPTY RIGHT SPACE) ===== */}
        <div className="max-w-[1400px] mx-auto w-full">
          {/* ===== SUBJECT CARDS GRID ===== */}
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
            {subjects.map((s, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border shadow-sm overflow-hidden
                hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                {/* TOP COLOR STRIP */}
                <div className={`h-2 ${s.color}`} />

                <div className="p-6 min-h-[260px] flex flex-col justify-between">
                  {/* HEADER */}
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.iconBg}`}
                      >
                        {s.icon}
                      </div>

                      <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                        ACTIVE
                      </span>
                    </div>

                    <h3 className="font-bold text-lg mb-2 leading-snug">
                      {s.title}
                    </h3>

                    <div className="flex gap-2 mb-5 flex-wrap">
                      <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                        {s.code}
                      </span>

                      <span
                        className={`text-xs px-2 py-1 rounded font-semibold ${s.chip}`}
                      >
                        {s.type}
                      </span>
                    </div>
                  </div>

                  {/* DETAILS */}
                  <div className="border-t pt-4 text-sm">
                    <div className="grid grid-cols-2 gap-y-3">
                      <div>
                        <p className="text-gray-400 text-xs uppercase">
                          Program
                        </p>
                        <p className="font-semibold">
                          {s.program}
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-400 text-xs uppercase">
                          Semester
                        </p>
                        <p className="font-semibold">
                          {s.semester}
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-400 text-xs uppercase">
                          Section
                        </p>
                        <p className="font-semibold">
                          {s.section}
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-400 text-xs uppercase">
                          Year
                        </p>
                        <p className="font-semibold">
                          {s.year}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ===== FOOTER ===== */}
          <p className="text-center text-gray-400 mt-16 text-sm">
            © 2024 CampusConnect. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}