// import React, { useMemo, useState } from "react";
// import { Search, X } from "lucide-react";
// import { useSidebar } from "../Context/SidebarContext";

// /* ================= TRANSACTION OPTIONS ================= */
// const TRANSACTIONS = ["Cash", "Online", "Cheque"];

// /* ================= SEED DATA ================= */
// const seedFees = [
//   {
//     id: 1,
//     rollNo: "2024001",
//     name: "Sarah Williams",
//     amount: 1200,
//     status: "Paid",
//     transaction: "Online",
//     receipt: "#REC-9921",
//   },
//   {
//     id: 2,
//     rollNo: "2024002",
//     name: "Michael Chen",
//     amount: 1200,
//     status: "Unpaid",
//     transaction: "Cash",
//     receipt: "-",
//   },
//   {
//     id: 3,
//     rollNo: "2024003",
//     name: "Jessica Davis",
//     amount: 850,
//     status: "Paid",
//     transaction: "Check",
//     receipt: "#REC-9922",
//   },
//   {
//     id: 4,
//     rollNo: "2024004",
//     name: "David Miller",
//     amount: 1200,
//     status: "Unpaid",
//     transaction: "Online",
//     receipt: "-",
//   },
//   {
//     id: 5,
//     rollNo: "2024005",
//     name: "Emily Wilson",
//     amount: 1500,
//     status: "Paid",
//     transaction: "Cash",
//     receipt: "#REC-9924",
//   },
// ];

// export default function FeeManagement() {
//   const { open } = useSidebar();

//   const [fees, setFees] = useState(seedFees);
//   const [query, setQuery] = useState("");
//   const [isAddOpen, setIsAddOpen] = useState(false);

//   /* ================= FILTER ================= */
//   const filteredFees = useMemo(() => {
//     if (!query) return fees;
//     return fees.filter(
//       (f) =>
//         f.rollNo.includes(query) ||
//         f.name.toLowerCase().includes(query.toLowerCase())
//     );
//   }, [query, fees]);

//   /* ================= ADD FEE ================= */
//   const handleAddFee = (payload) => {
//     setFees((prev) => [
//       {
//         id: crypto.randomUUID(),
//         rollNo: payload.rollNo,
//         name: payload.name,
//         amount: payload.amount,
//         transaction: payload.transaction,
//         status: "Unpaid",
//         receipt: "-",
//       },
//       ...prev,
//     ]);
//     setIsAddOpen(false);
//   };

//   return (
//     <>
//       {/* ================= HEADER ================= */}
//       <header
//         className={`fixed top-0 right-0 z-40 h-16 bg-white border-b
//         transition-all duration-300
//         ${open ? "left-64" : "left-20"}`}
//       >
//         <div className="h-full px-6 flex items-center justify-between">
//           <div>
//             <h1 className="text-xl font-bold text-gray-900">Fee Management</h1>
//             <p className="text-sm text-gray-500">
//               Define and monitor student fee payments
//             </p>
//           </div>

//           <div className="flex items-center gap-4">
//             <div className="relative w-[340px] hidden lg:block">
//               <Search
//                 size={16}
//                 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
//               />
//               <input
//                 value={query}
//                 onChange={(e) => setQuery(e.target.value)}
//                 placeholder="Search by roll number or student name"
//                 className="w-full h-11 rounded-xl border bg-gray-50
//                 pl-11 pr-4 text-sm focus:ring-2 focus:ring-blue-300"
//               />
//             </div>

//             <button
//               onClick={() => setIsAddOpen(true)}
//               className="h-11 px-5 rounded-xl bg-blue-600 text-white
//               font-semibold text-sm hover:bg-blue-700 transition"
//             >
//               + Add Fee
//             </button>
//           </div>
//         </div>
//       </header>

//       {/* ================= PAGE CONTENT ================= */}
//       <main className="pt-10 px-8 pb-8">
//         <div className="bg-white rounded-xl border overflow-hidden shadow-sm">
//           <table className="w-full text-sm">
//             <thead className="bg-gray-100 text-gray-600">
//               <tr>
//                 <th className="px-6 py-4 text-left">Roll No</th>
//                 <th className="px-6 py-4 text-left">Student Name</th>
//                 <th className="px-6 py-4 text-left">Fee Amount</th>
//                 <th className="px-6 py-4 text-left">Transaction</th>
//                 <th className="px-6 py-4 text-left">Status</th>
//                 <th className="px-6 py-4 text-left">Receipt No</th>
//               </tr>
//             </thead>

//             <tbody className="divide-y">
//               {filteredFees.map((f) => (
//                 <tr key={f.id} className="hover:bg-gray-50">
//                   <td className="px-6 py-4 font-medium">{f.rollNo}</td>
//                   <td className="px-6 py-4">{f.name}</td>
//                   <td className="px-6 py-4">${f.amount.toFixed(2)}</td>

//                   {/* Transaction Dropdown (Display) */}
//                   <td className="px-6 py-4">
//                     <select
//                       value={f.transaction}
//                       onChange={(e) =>
//                         setFees((prev) =>
//                           prev.map((x) =>
//                             x.id === f.id
//                               ? { ...x, transaction: e.target.value }
//                               : x
//                           )
//                         )
//                       }
//                       className="h-9 rounded-lg border px-2 text-sm"
//                     >
//                       {TRANSACTIONS.map((t) => (
//                         <option key={t} value={t}>
//                           {t}
//                         </option>
//                       ))}
//                     </select>
//                   </td>

//                   <td className="px-6 py-4">
//                     <span
//                       className={`px-3 py-1 rounded-full text-xs font-medium
//                       ${
//                         f.status === "Paid"
//                           ? "bg-green-100 text-green-700"
//                           : "bg-red-100 text-red-600"
//                       }`}
//                     >
//                       {f.status}
//                     </span>
//                   </td>

//                   <td className="px-6 py-4 text-gray-500">{f.receipt}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </main>

//       {/* ================= ADD FEE MODAL ================= */}
//       {isAddOpen && (
//         <AddFeeModal
//           onClose={() => setIsAddOpen(false)}
//           onSave={handleAddFee}
//         />
//       )}
//     </>
//   );
// }

// /* ================= ADD FEE MODAL ================= */
// function AddFeeModal({ onClose, onSave }) {
//   const [form, setForm] = useState({
//     rollNo: "",
//     name: "",
//     amount: "",
//     transaction: "",
//   });

//   const [errors, setErrors] = useState({});

//   const validate = () => {
//     const e = {};
//     if (!form.rollNo.trim()) e.rollNo = "Roll number is required";
//     if (!form.name.trim()) e.name = "Student name is required";
//     if (!form.amount || Number(form.amount) <= 0)
//       e.amount = "Enter valid amount";
//     if (!form.transaction) e.transaction = "Select transaction type";
//     setErrors(e);
//     return Object.keys(e).length === 0;
//   };

//   const handleSubmit = () => {
//     if (!validate()) return;
//     onSave({
//       rollNo: form.rollNo,
//       name: form.name,
//       amount: Number(form.amount),
//       transaction: form.transaction,
//     });
//   };

//   return (
//     <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
//       <div className="bg-white w-full max-w-md rounded-xl shadow-xl">
//         <div className="flex items-center justify-between px-5 py-4 border-b">
//           <h3 className="font-semibold text-lg">Add Fee</h3>
//           <button onClick={onClose}>
//             <X size={18} />
//           </button>
//         </div>

//         <div className="p-5 space-y-4">
//           <Input
//             label="Roll Number"
//             value={form.rollNo}
//             error={errors.rollNo}
//             onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
//           />
//           <Input
//             label="Student Name"
//             value={form.name}
//             error={errors.name}
//             onChange={(e) => setForm({ ...form, name: e.target.value })}
//           />
//           <Input
//             label="Fee Amount"
//             type="number"
//             value={form.amount}
//             error={errors.amount}
//             onChange={(e) => setForm({ ...form, amount: e.target.value })}
//           />

//           {/* Transaction Dropdown */}
//           <div>
//             <label className="block text-sm font-medium mb-1">
//               Transaction
//             </label>
//             <select
//               value={form.transaction}
//               onChange={(e) =>
//                 setForm({ ...form, transaction: e.target.value })
//               }
//               className={`w-full h-10 rounded-lg border px-3 text-sm
//               ${
//                 errors.transaction
//                   ? "border-red-500"
//                   : "border-gray-300"
//               }`}
//             >
//               <option value="">Select Transaction</option>
//               {TRANSACTIONS.map((t) => (
//                 <option key={t} value={t}>
//                   {t}
//                 </option>
//               ))}
//             </select>
//             {errors.transaction && (
//               <p className="text-xs text-red-500 mt-1">
//                 {errors.transaction}
//               </p>
//             )}
//           </div>

//           <p className="text-xs text-gray-500">
//             Default status will be set to <b>Unpaid</b>
//           </p>
//         </div>

//         <div className="flex justify-end gap-3 px-5 py-4 border-t">
//           <button
//             onClick={onClose}
//             className="px-4 py-2 rounded-lg border text-sm"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={handleSubmit}
//             className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold"
//           >
//             Save Fee
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ================= INPUT ================= */
// function Input({ label, error, ...props }) {
//   return (
//     <div>
//       <label className="block text-sm font-medium mb-1">{label}</label>
//       <input
//         {...props}
//         className={`w-full h-10 rounded-lg border px-3 text-sm
//         ${error ? "border-red-500" : "border-gray-300"}`}
//       />
//       {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
//     </div>
//   );
// }
import React, { useMemo, useState, useEffect } from "react";
import { Search } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

const TRANSACTIONS = ["Select", "Cash", "Online", "Cheque"];

export default function FeeManagement() {
  const { open } = useSidebar();

  const [fees, setFees] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      setLoading(true);
      const res = await api.get("admin/fees");
      setFees(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch fees", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= FILTER ================= */
  const filteredFees = useMemo(() => {
    if (!query) return fees;
    return fees.filter(
      (f) =>
        String(f.student?.rollNo).includes(query) ||
        `${f.student?.firstName} ${f.student?.lastName}`
          .toLowerCase()
          .includes(query.toLowerCase())
    );
  }, [query, fees]);

  /* ================= TRANSACTION CHANGE HANDLER ================= */
  const handleTransactionChange = async (feeId, transactionType) => {
    try {
      setUpdating(feeId);
      const newStatus = transactionType === "Select" ? "PENDING" : "PAID";
      await api.put(`admin/fee/${feeId}/status`, {
        feeStatus: newStatus,
        transactionType,
      });
      setFees((prev) =>
        prev.map((f) =>
          f.feeId === feeId
            ? { ...f, feeStatus: newStatus, transactionType }
            : f
        )
      );
    } catch (err) {
      alert("Failed to update fee status");
      fetchFees();
    } finally {
      setUpdating(null);
    }
  };

  return (
    <>
      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 z-40 h-16 bg-white border-b
        transition-all duration-300
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Fee Management</h1>
            <p className="text-sm text-gray-500">
              Define and monitor student fee payments
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-[340px] hidden lg:block">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by roll number or student name"
                className="w-full h-11 rounded-xl border bg-gray-50
                pl-11 pr-4 text-sm focus:ring-2 focus:ring-blue-300"
              />
            </div>
          </div>
        </div>
      </header>

      {/* ================= PAGE CONTENT ================= */}
      <main className="pt-20 px-8 pb-8">
        <div className="bg-white rounded-xl border overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="px-6 py-4 text-left">Roll No</th>
                <th className="px-6 py-4 text-left">Student Name</th>
                <th className="px-6 py-4 text-left">Course</th>
                <th className="px-6 py-4 text-left">Fee Amount</th>
                <th className="px-6 py-4 text-left">Transaction</th>
                <th className="px-6 py-4 text-left">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">Loading...</td></tr>
              ) : filteredFees.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">No fee records found</td></tr>
              ) : (
                filteredFees.map((f) => (
                  <tr key={f.feeId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium">{f.student?.rollNo}</td>
                    <td className="px-6 py-4">{f.student?.firstName} {f.student?.lastName}</td>
                    <td className="px-6 py-4">{f.student?.classMaster?.course?.courseName}</td>
                    <td className="px-6 py-4">₹{f.feeAmount?.toFixed(2)}</td>

                    {/* Transaction Dropdown */}
                    <td className="px-6 py-4">
                      <select
                        value={f.transactionType || "Select"}
                        disabled={updating === f.feeId}
                        onChange={(e) => handleTransactionChange(f.feeId, e.target.value)}
                        className="h-9 rounded-lg border px-2 text-sm disabled:opacity-50"
                      >
                        {TRANSACTIONS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium
                        ${
                          f.feeStatus === "PAID"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {f.feeStatus === "PAID" ? "Paid" : "Unpaid"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}