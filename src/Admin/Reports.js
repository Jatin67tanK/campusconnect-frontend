// import React, { useMemo, useState } from "react";
// import { Search } from "lucide-react";
// import { useSidebar } from "../Context/SidebarContext";

// /* ================== DUMMY DATA ================== */

// const feeReportsData = [
//   { roll: "CSE-2023-001", name: "Alex Morgan", amount: "$4,500.00", status: "Paid", receipt: "REC-89210" },
//   { roll: "CSE-2023-042", name: "Sarah Connor", amount: "$4,500.00", status: "Unpaid", receipt: "-" },
//   { roll: "ECE-2023-105", name: "Michael Chang", amount: "$3,200.00", status: "Paid", receipt: "REC-89212" },
//   { roll: "ME-2023-018", name: "Jessica Pearson", amount: "$4,500.00", status: "Partial", receipt: "REC-89215" },
//   { roll: "CSE-2023-088", name: "David Ross", amount: "$4,500.00", status: "Paid", receipt: "REC-89222" },
//   { roll: "CIV-2023-012", name: "Emily Watson", amount: "$3,800.00", status: "Unpaid", receipt: "-" },
//   { roll: "CSE-2023-112", name: "James Chen", amount: "$4,500.00", status: "Paid", receipt: "REC-89230" },
// ];

// const resultReportsData = [
//   { roll: "CSE-2023-001", name: "Alex Morgan", semester: "Semester 4", status: "Entered" },
//   { roll: "CSE-2023-042", name: "Sarah Connor", semester: "Semester 4", status: "Not Entered" },
//   { roll: "ECE-2023-105", name: "Michael Chang", semester: "Semester 2", status: "Entered" },
//   { roll: "ME-2023-018", name: "Jessica Pearson", semester: "Semester 6", status: "Entered" },
//   { roll: "CSE-2023-088", name: "David Ross", semester: "Semester 4", status: "Entered" },
//   { roll: "CIV-2023-012", name: "Emily Watson", semester: "Semester 2", status: "Not Entered" },
//   { roll: "CSE-2023-112", name: "James Chen", semester: "Semester 4", status: "Entered" },
// ];

// /* ================== STATUS BADGE ================== */

// function StatusBadge({ status }) {
//   const styles = {
//     Paid: "bg-green-100 text-green-700",
//     Unpaid: "bg-red-100 text-red-700",
//     Partial: "bg-amber-100 text-amber-700",
//     Entered: "bg-green-100 text-green-700",
//     "Not Entered": "bg-red-100 text-red-700",
//   };

//   return (
//     <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status]}`}>
//       {status}
//     </span>
//   );
// }

// /* ================== MAIN COMPONENT ================== */

// export default function ReportsManagement() {
//   const { open } = useSidebar(); // ✅ FIXED
//   const [activeTab, setActiveTab] = useState("fee");
//   const [query, setQuery] = useState("");

//   const filteredFeeReports = useMemo(() => {
//     const q = query.toLowerCase();
//     return feeReportsData.filter(
//       (r) => r.roll.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)
//     );
//   }, [query]);

//   const filteredResultReports = useMemo(() => {
//     const q = query.toLowerCase();
//     return resultReportsData.filter(
//       (r) => r.roll.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)
//     );
//   }, [query]);

//   return (
//     <div className="min-h-screen bg-gray-50 overflow-x-hidden">
//       {/* ================= HEADER ================= */}
//       <header
//               className={`fixed top-0 right-0 h-16 z-40 bg-white border-b
//               transition-all duration-300
//               ${open ? "left-64" : "left-20"}`}
//             >
//               <div className="h-full px-6 flex items-center justify-between">
//                 <div>
//                   <h1 className="text-lg font-bold text-gray-900">
//                     Reports
//                   </h1>
//                   <p className="text-sm text-gray-500">
//                     View System-Level Summaries
//                   </p>
//                 </div>
      
//                 {/* SEARCH BAR IN HEADER */}
//                 <div className="relative w-80 hidden lg:block">
//                   <Search
//                     size={16}
//                     className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//                   />
//                   <input
//                     value={query}
//                     onChange={(e) => setQuery(e.target.value)}
//                     placeholder="Search by roll number or student name"
//                     className="w-full h-10 pl-10 pr-4 rounded-lg border border-gray-200 text-sm"
//                   />
//                 </div>
//               </div>
//             </header>

//       {/* ================= MAIN CONTENT ================= */}
//       <main
//         className={`pt-10 px-8 pb-8 transition-all duration-300
//         ${open ? "ml-0" : "ml-0"}`}
//       >
//         {/* TABS */}
//         <div className="flex gap-6 border-b mb-6">
//           <button
//             onClick={() => setActiveTab("fee")}
//             className={`pb-3 text-sm font-semibold ${
//               activeTab === "fee"
//                 ? "border-b-2 border-blue-600 text-blue-600"
//                 : "text-gray-500"
//             }`}
//           >
//             Fee Report
//           </button>

//           <button
//             onClick={() => setActiveTab("result")}
//             className={`pb-3 text-sm font-semibold ${
//               activeTab === "result"
//                 ? "border-b-2 border-blue-600 text-blue-600"
//                 : "text-gray-500"
//             }`}
//           >
//             Result Report
//           </button>
//         </div>

//         {/* SEARCH */}
        

//         {/* TABLE */}
//         <div className="bg-white rounded-xl border overflow-hidden">
//           {activeTab === "fee" ? (
//             <table className="w-full text-sm">
//               <thead className="bg-gray-50 text-gray-500 text-xs">
//                 <tr>
//                   <th className="px-6 py-4 text-left">ROLL NUMBER</th>
//                   <th className="px-6 py-4 text-left">STUDENT NAME</th>
//                   <th className="px-6 py-4 text-left">FEE AMOUNT</th>
//                   <th className="px-6 py-4 text-left">STATUS</th>
//                   <th className="px-6 py-4 text-left">RECEIPT NO.</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredFeeReports.map((r, i) => (
//                   <tr key={i} className="border-t">
//                     <td className="px-6 py-4 font-medium">{r.roll}</td>
//                     <td className="px-6 py-4">{r.name}</td>
//                     <td className="px-6 py-4">{r.amount}</td>
//                     <td className="px-6 py-4">
//                       <StatusBadge status={r.status} />
//                     </td>
//                     <td className="px-6 py-4 text-blue-600">{r.receipt}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           ) : (
//             <table className="w-full text-sm">
//               <thead className="bg-gray-50 text-gray-500 text-xs">
//                 <tr>
//                   <th className="px-6 py-4 text-left">ROLL NUMBER</th>
//                   <th className="px-6 py-4 text-left">STUDENT NAME</th>
//                   <th className="px-6 py-4 text-left">SEMESTER</th>
//                   <th className="px-6 py-4 text-left">RESULT STATUS</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredResultReports.map((r, i) => (
//                   <tr key={i} className="border-t">
//                     <td className="px-6 py-4 font-medium">{r.roll}</td>
//                     <td className="px-6 py-4">{r.name}</td>
//                     <td className="px-6 py-4">{r.semester}</td>
//                     <td className="px-6 py-4">
//                       <StatusBadge status={r.status} />
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           )}
//         </div>
//       </main>
//     </div>
//   );
// }
import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

/* ================== DUMMY DATA ================== */

const feeReportsData = [
  { roll: "CSE-2023-001", name: "Alex Morgan", amount: "$4,500.00", status: "Paid" },
  { roll: "CSE-2023-042", name: "Sarah Connor", amount: "$4,500.00", status: "Unpaid" },
  { roll: "ECE-2023-105", name: "Michael Chang", amount: "$3,200.00", status: "Paid" },
  { roll: "ME-2023-018", name: "Jessica Pearson", amount: "$4,500.00", status: "Unpaid" }, // Partial → Unpaid
  { roll: "CSE-2023-088", name: "David Ross", amount: "$4,500.00", status: "Paid" },
  { roll: "CIV-2023-012", name: "Emily Watson", amount: "$3,800.00", status: "Unpaid" },
  { roll: "CSE-2023-112", name: "James Chen", amount: "$4,500.00", status: "Paid" },
];

const resultReportsData = [
  { roll: "CSE-2023-001", name: "Alex Morgan", semester: "Semester 4", status: "Entered" },
  { roll: "CSE-2023-042", name: "Sarah Connor", semester: "Semester 4", status: "Not Entered" },
  { roll: "ECE-2023-105", name: "Michael Chang", semester: "Semester 2", status: "Entered" },
  { roll: "ME-2023-018", name: "Jessica Pearson", semester: "Semester 6", status: "Entered" },
  { roll: "CSE-2023-088", name: "David Ross", semester: "Semester 4", status: "Entered" },
  { roll: "CIV-2023-012", name: "Emily Watson", semester: "Semester 2", status: "Not Entered" },
  { roll: "CSE-2023-112", name: "James Chen", semester: "Semester 4", status: "Entered" },
];

/* ================== STATUS BADGE ================== */

function StatusBadge({ status }) {
  const styles = {
    Paid: "bg-green-100 text-green-700",
    Unpaid: "bg-red-100 text-red-700",
    Entered: "bg-green-100 text-green-700",
    "Not Entered": "bg-red-100 text-red-700",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}

/* ================== MAIN COMPONENT ================== */

export default function ReportsManagement() {
  const { open } = useSidebar();
  const [activeTab, setActiveTab] = useState("fee");
  const [query, setQuery] = useState("");

  const filteredFeeReports = useMemo(() => {
    const q = query.toLowerCase();
    return feeReportsData.filter(
      (r) => r.roll.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredResultReports = useMemo(() => {
    const q = query.toLowerCase();
    return resultReportsData.filter(
      (r) => r.roll.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 z-40 bg-white border-b
        transition-all duration-300
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-6 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Reports</h1>
            <p className="text-sm text-gray-500">View System-Level Summaries</p>
          </div>

          <div className="relative w-80 hidden lg:block">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by roll number or student name"
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-gray-200 text-sm"
            />
          </div>
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main
        className={`pt-10 px-8 pb-8 transition-all duration-300
        ${open ? "ml-0" : "ml-0"}`}
      >
        {/* TABS */}
        <div className="flex gap-6 border-b mb-6">
          <button
            onClick={() => setActiveTab("fee")}
            className={`pb-3 text-sm font-semibold ${
              activeTab === "fee"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500"
            }`}
          >
            Fee Report
          </button>

          <button
            onClick={() => setActiveTab("result")}
            className={`pb-3 text-sm font-semibold ${
              activeTab === "result"
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-500"
            }`}
          >
            Result Report
          </button>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-xl border overflow-hidden">
          {activeTab === "fee" ? (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs">
                <tr>
                  <th className="px-6 py-4 text-left">ROLL NUMBER</th>
                  <th className="px-6 py-4 text-left">STUDENT NAME</th>
                  <th className="px-6 py-4 text-left">FEE AMOUNT</th>
                  <th className="px-6 py-4 text-left">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredFeeReports.map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-6 py-4 font-medium">{r.roll}</td>
                    <td className="px-6 py-4">{r.name}</td>
                    <td className="px-6 py-4">{r.amount}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs">
                <tr>
                  <th className="px-6 py-4 text-left">ROLL NUMBER</th>
                  <th className="px-6 py-4 text-left">STUDENT NAME</th>
                  <th className="px-6 py-4 text-left">SEMESTER</th>
                  <th className="px-6 py-4 text-left">RESULT STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredResultReports.map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-6 py-4 font-medium">{r.roll}</td>
                    <td className="px-6 py-4">{r.name}</td>
                    <td className="px-6 py-4">{r.semester}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}