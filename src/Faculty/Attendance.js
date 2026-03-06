// import { useState } from "react";
// import { useSidebar } from "../Context/SidebarContext";
// import { Check } from "lucide-react";

// export default function Attendance() {
//   const { open } = useSidebar();

//   const subjects = [
//     { title: "Data Structures", chip: "CS-A" },
//     { title: "Database Systems", chip: "CS-A" },
//     { title: "Operating Systems", chip: "CS-A" },
//     { title: "Computer Networks", chip: "CS-A" },
//   ];

//   const [selectedSubject, setSelectedSubject] = useState(0);

//   const [students, setStudents] = useState([
//     { id: 201, name: "Anjali Singh", present: true },
//     { id: 202, name: "Anjali Singh", present: true },
//     { id: 203, name: "Rahul Sharma", present: false },
//     { id: 204, name: "Rahul Sharma", present: false },
//     { id: 205, name: "Rahul Sharma", present: false },
//   ]);

//   const toggleAttendance = (index) => {
//     const next = [...students];
//     next[index].present = !next[index].present;
//     setStudents(next);
//   };

//   const saveAttendance = () => {
//     console.log("Saved:", students);
//     alert("Attendance Saved");
//   };

//   const presentCount = students.filter(s => s.present).length;
//   const absentCount = students.length - presentCount;
//   const attendanceRate = Math.round((presentCount / students.length) * 100);

//   return (
//     <div className="min-h-screen bg-[#f4f6f8]">

//       {/* ================= HEADER ================= */}
//       <header
//         className={`fixed top-0 right-0 h-16 bg-white border-b z-40
//         transition-all duration-300
//         ${open ? "left-64" : "left-20"}`}
//       >
//         <div className="h-full px-8 flex items-center">
//           <h1 className="text-lg font-semibold text-gray-900">
//             Attendance
//           </h1>
//         </div>
//       </header>

//       {/* ================= MAIN ================= */}
//       <main
//         className={`pt-24 transition-all duration-300
//         ${open ? "ml-64" : "ml-20"}`}
//       >
//         <div className="max-w-7xl mx-auto px-6 pb-12 space-y-7">

//           {/* ================= HERO ================= */}
//           <div className="bg-white rounded-2xl border shadow-sm px-12 py-9">
//             <div className="flex justify-between items-center">
//               <div>
//                 <h2 className="text-2xl font-semibold text-gray-900">
//                   Faculty Attendance
//                 </h2>
//                 <p className="text-sm text-gray-500 mt-1">
//                   Mark attendance for today
//                 </p>
//               </div>

//               <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
//                 👤
//               </div>
//             </div>
//           </div>

//           {/* ================= SUBJECTS ================= */}
//           <div className="flex gap-5 overflow-x-auto pb-2">
//             {subjects.map((sub, i) => (
//               <div
//                 key={i}
//                 onClick={() => setSelectedSubject(i)}
//                 className={`min-w-[250px] bg-white rounded-xl border px-6 py-5 cursor-pointer transition
//                 ${
//                   selectedSubject === i
//                     ? "border-2 border-blue-500 shadow-sm"
//                     : "border-gray-200 hover:shadow-sm"
//                 }`}
//               >
//                 <div className="flex items-center gap-3 mb-3">
//                   <div className="w-11 h-11 rounded-full bg-gray-200" />

//                   <div>
//                     <p className="text-sm font-semibold text-gray-900">
//                       {sub.title}
//                     </p>
//                     <p className="text-xs text-gray-500">
//                       {sub.chip}
//                     </p>
//                   </div>
//                 </div>

//                 <p className="text-xs text-gray-400">
//                   Semester Fall 2024
//                 </p>
//               </div>
//             ))}
//           </div>

//           {/* ================= GRID ================= */}
//           <div className="grid grid-cols-1 xl:grid-cols-5 gap-7">

//             {/* ================= STUDENTS ================= */}
//             <div className="xl:col-span-3 bg-white rounded-2xl border shadow-sm p-9">

//               <h3 className="text-xl font-semibold text-gray-900 mb-7">
//                 Student List
//               </h3>

//               <div className="grid grid-cols-4 text-xs text-gray-400 uppercase tracking-wide border-b pb-4">
//                 <div>Roll No</div>
//                 <div>Student Name</div>
//                 <div>Attendance</div>
//                 <div className="text-right">Actions</div>
//               </div>

//               <div className="divide-y">
//                 {students.map((s, i) => (
//                   <div key={i} className="grid grid-cols-4 items-center py-6">

//                     <div className="text-sm text-gray-700">
//                       {s.id}
//                     </div>

//                     <div className="flex items-center gap-3">
//                       <div className="w-11 h-11 rounded-full bg-gray-200" />
//                       <span className="text-sm font-medium text-gray-800">
//                         {s.name}
//                       </span>
//                     </div>

//                     <div>
//                       <span
//                         className={`text-sm font-medium
//                         ${s.present ? "text-green-600" : "text-red-500"}`}
//                       >
//                         ● {s.present ? "Present" : "Absent"}
//                       </span>
//                     </div>

//                     <div className="flex justify-end">
//                       <ToggleSwitch
//                         active={s.present}
//                         onClick={() => toggleAttendance(i)}
//                       />
//                     </div>

//                   </div>
//                 ))}
//               </div>
//             </div>

//             {/* ================= RIGHT PANEL ================= */}
//             <div className="xl:col-span-2 space-y-6">

//               <InfoCard
//                 title="Today's Session"
//                 content={
//                   <>
//                     <p>Subject: <span className="font-medium">{subjects[selectedSubject].title}</span></p>
//                     <p>Division: <span className="font-medium">CS-A</span></p>
//                     <p>Time: <span className="font-medium">10:30 AM – 11:30 AM</span></p>
//                     <p>Room: <span className="font-medium">Lab 3</span></p>
//                   </>
//                 }
//               />

//               <div className="bg-white rounded-xl border shadow-sm px-8 py-7">
//                 <p className="text-xs text-gray-400 uppercase mb-5">
//                   Attendance Analytics
//                 </p>

//                 <div className="mb-5">
//                   <div className="flex justify-between text-sm mb-2">
//                     <span className="text-gray-600">Attendance Rate</span>
//                     <span className="font-semibold text-gray-800">
//                       {attendanceRate}%
//                     </span>
//                   </div>

//                   <div className="w-full bg-gray-200 rounded-full h-2.5">
//                     <div
//                       className="bg-green-500 h-2.5 rounded-full transition-all"
//                       style={{ width: `${attendanceRate}%` }}
//                     />
//                   </div>
//                 </div>

//                 <div className="flex justify-between text-sm">
//                   <span className="text-green-600">
//                     Present: {presentCount}
//                   </span>
//                   <span className="text-red-500">
//                     Absent: {absentCount}
//                   </span>
//                 </div>
//               </div>

//               <InfoCard
//                 title="Summary"
//                 content={
//                   <p>
//                     Total Students: <span className="font-medium">{students.length}</span>
//                   </p>
//                 }
//               />

//               <button
//                 onClick={saveAttendance}
//                 className="w-full bg-green-600 text-white py-3.5 rounded-xl shadow-sm hover:bg-green-700 transition font-medium"
//               >
//                 Save Attendance
//               </button>

//             </div>
//           </div>
//         </div>
//       </main>
//     </div>
//   );
// }

// /* ================= CARD ================= */

// function InfoCard({ title, content }) {
//   return (
//     <div className="bg-white rounded-xl border shadow-sm px-8 py-7">
//       <p className="text-xs text-gray-400 uppercase mb-4">
//         {title}
//       </p>
//       <div className="space-y-2 text-sm text-gray-700">
//         {content}
//       </div>
//     </div>
//   );
// }

// /* ================= TOGGLE ================= */

// function ToggleSwitch({ active, onClick }) {
//   return (
//     <div
//       onClick={onClick}
//       className={`w-12 h-6 rounded-full cursor-pointer transition relative
//       ${active ? "bg-green-500" : "bg-red-400"}`}
//     >
//       <div
//         className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition
//         ${active ? "left-6" : "left-0.5"}`}
//       />
//     </div>
//   );
// }
import { useState } from "react";
import { useSidebar } from "../Context/SidebarContext";

export default function Attendance() {
  const { open } = useSidebar();

  const subjects = [
    { title: "Data Structures", chip: "CS-A" },
    { title: "Database Systems", chip: "CS-A" },
    { title: "Operating Systems", chip: "CS-A" },
    { title: "Computer Networks", chip: "CS-A" },
  ];

  const [selectedSubject, setSelectedSubject] = useState(0);

  const [students, setStudents] = useState([
    { id: 201, name: "Anjali Singh", present: true },
    { id: 202, name: "Anjali Singh", present: true },
    { id: 203, name: "Rahul Sharma", present: false },
    { id: 204, name: "Rahul Sharma", present: false },
    { id: 205, name: "Rahul Sharma", present: false },
  ]);

  const toggleAttendance = (index) => {
    const next = [...students];
    next[index].present = !next[index].present;
    setStudents(next);
  };

  const saveAttendance = () => {
    console.log("Saved:", students);
    alert("Attendance Saved");
  };

  const presentCount = students.filter(s => s.present).length;
  const absentCount = students.length - presentCount;
  const attendanceRate = Math.round((presentCount / students.length) * 100);

  return (
    <div className="min-h-screen bg-[#f4f6f8]">

      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b z-40
        transition-all duration-300
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-10 flex items-center">
          <h1 className="text-lg font-semibold text-gray-900">
            Attendance
          </h1>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="w-full px-10 pb-14 space-y-8">

          {/* ================= HERO ================= */}
          <div className="bg-white rounded-2xl border shadow-sm px-14 py-10">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">
                  Faculty Attendance
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Mark attendance for today
                </p>
              </div>

              <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center">
                👤
              </div>
            </div>
          </div>

          {/* ================= SUBJECTS ================= */}
          <div className="flex gap-6 overflow-x-auto pb-3">
            {subjects.map((sub, i) => (
              <div
                key={i}
                onClick={() => setSelectedSubject(i)}
                className={`min-w-[300px] bg-white rounded-xl border px-7 py-6 cursor-pointer transition
                ${
                  selectedSubject === i
                    ? "border-2 border-blue-500 shadow-sm"
                    : "border-gray-200 hover:shadow-sm"
                }`}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gray-200" />

                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {sub.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {sub.chip}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-gray-400">
                  Semester Fall 2024
                </p>
              </div>
            ))}
          </div>

          {/* ================= GRID ================= */}
          <div className="grid grid-cols-1 xl:grid-cols-7 gap-8">

            {/* ================= STUDENTS ================= */}
            <div className="xl:col-span-5 bg-white rounded-2xl border shadow-sm p-10">

              <h3 className="text-xl font-semibold text-gray-900 mb-8">
                Student List
              </h3>

              <div className="grid grid-cols-4 text-xs text-gray-400 uppercase tracking-wide border-b pb-5">
                <div>Roll No</div>
                <div>Student Name</div>
                <div>Attendance</div>
                <div className="text-right">Actions</div>
              </div>

              <div className="divide-y">
                {students.map((s, i) => (
                  <div key={i} className="grid grid-cols-4 items-center py-7">

                    <div className="text-sm text-gray-700">
                      {s.id}
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gray-200" />
                      <span className="text-sm font-medium text-gray-800">
                        {s.name}
                      </span>
                    </div>

                    <div>
                      <span
                        className={`text-sm font-medium
                        ${s.present ? "text-green-600" : "text-red-500"}`}
                      >
                        ● {s.present ? "Present" : "Absent"}
                      </span>
                    </div>

                    <div className="flex justify-end">
                      <ToggleSwitch
                        active={s.present}
                        onClick={() => toggleAttendance(i)}
                      />
                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* ================= RIGHT PANEL ================= */}
            <div className="xl:col-span-2 space-y-7">

              <CircularProgress value={attendanceRate} />

              <div className="grid grid-cols-2 gap-5">
                <StatCard label="Present" value={presentCount} color="green" />
                <StatCard label="Absent" value={absentCount} color="red" />
              </div>

              <InfoCard
                title="Today's Session"
                content={
                  <>
                    <p>Subject: <span className="font-medium">{subjects[selectedSubject].title}</span></p>
                    <p>Division: <span className="font-medium">CS-A</span></p>
                    <p>Time: <span className="font-medium">10:30 AM – 11:30 AM</span></p>
                    <p>Room: <span className="font-medium">Lab 3</span></p>
                  </>
                }
              />

              <button
                onClick={saveAttendance}
                className="w-full bg-green-600 text-white py-4 rounded-xl shadow-sm hover:bg-green-700 transition font-medium"
              >
                Save Attendance
              </button>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function CircularProgress({ value }) {
  const radius = 56;
  const stroke = 9;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="bg-white rounded-xl border shadow-sm p-8 flex flex-col items-center">
      <p className="text-xs text-gray-400 uppercase mb-5">Attendance Rate</p>
      <svg height={radius * 2} width={radius * 2}>
        <circle stroke="#e5e7eb" fill="transparent" strokeWidth={stroke}
          r={normalizedRadius} cx={radius} cy={radius} />
        <circle stroke="#22c55e" fill="transparent" strokeWidth={stroke}
          strokeDasharray={circumference + " " + circumference}
          style={{ strokeDashoffset }} strokeLinecap="round"
          r={normalizedRadius} cx={radius} cy={radius} />
      </svg>
      <p className="text-2xl font-semibold text-gray-900 mt-4">{value}%</p>
    </div>
  );
}

function StatCard({ label, value, color }) {
  const styles =
    color === "green"
      ? "text-green-600 bg-green-50"
      : "text-red-500 bg-red-50";

  return (
    <div className={`rounded-xl p-5 ${styles}`}>
      <p className="text-xs uppercase">{label}</p>
      <p className="text-xl font-semibold">{value}</p>
    </div>
  );
}

function InfoCard({ title, content }) {
  return (
    <div className="bg-white rounded-xl border shadow-sm px-9 py-8">
      <p className="text-xs text-gray-400 uppercase mb-5">{title}</p>
      <div className="space-y-2 text-sm text-gray-700">{content}</div>
    </div>
  );
}

function ToggleSwitch({ active, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`w-14 h-7 rounded-full cursor-pointer transition relative
      ${active ? "bg-green-500" : "bg-red-400"}`}
    >
      <div
        className={`w-6 h-6 bg-white rounded-full absolute top-0.5 transition
        ${active ? "left-7" : "left-0.5"}`}
      />
    </div>
  );
}