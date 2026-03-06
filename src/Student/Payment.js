import { Download } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

/* ================= PAYMENT RECEIPT ================= */

export default function PaymentReceipt() {
  const { open } = useSidebar();

  const receipts = [
    {
      id: "#REC-2023-089",
      date: "Oct 12, 2023",
      semester: "Semester 5",
      amount: "$2,500.00",
    },
    {
      id: "#REC-2023-042",
      date: "Mar 15, 2023",
      semester: "Semester 4",
      amount: "$2,500.00",
    },
    {
      id: "#REC-2022-156",
      date: "Oct 10, 2022",
      semester: "Semester 3",
      amount: "$2,400.00",
    },
    {
      id: "#REC-2022-011",
      date: "Mar 12, 2022",
      semester: "Semester 2",
      amount: "$2,400.00",
    },
    {
      id: "#REC-2021-098",
      date: "Oct 08, 2021",
      semester: "Semester 1",
      amount: "$2,300.00",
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
        <div className="h-full px-8 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">
            Payment Receipt
          </h1>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                Alex Morgan
              </p>
              <p className="text-xs text-gray-500">
                B.Tech (CS) • Sem 5
              </p>
            </div>

            <img
              src="https://i.pravatar.cc/40?img=12"
              alt="Student"
              className="w-9 h-9 rounded-full object-cover"
            />
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 px-6 pb-16 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="max-w-6xl">
          {/* ================= TABLE CARD ================= */}
          <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b">
              <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">
                Payment Receipt List
              </h2>
            </div>

            {/* TABLE HEADER */}
            <div className="grid grid-cols-6 gap-4 px-6 py-4 text-xs font-semibold text-gray-500 uppercase border-b">
              <div>Receipt Number</div>
              <div>Payment Date</div>
              <div>Fee Type / Semester</div>
              <div>Amount Paid</div>
              <div>Payment Status</div>
              <div className="text-right">Action</div>
            </div>

            {/* TABLE ROWS */}
            {receipts.map((r) => (
              <div
                key={r.id}
                className="grid grid-cols-6 gap-4 px-6 py-4 items-center border-b last:border-none"
              >
                <div className="text-sm font-medium text-gray-900">
                  {r.id}
                </div>

                <div className="text-sm text-gray-600">
                  {r.date}
                </div>

                <div className="text-sm text-gray-600">
                  <p className="font-medium text-gray-800">
                    {r.semester}
                  </p>
                  <p className="text-xs text-gray-500">
                    Tuition
                  </p>
                </div>

                <div className="text-sm font-semibold text-gray-900">
                  {r.amount}
                </div>

                <div>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    <span className="w-2 h-2 bg-green-600 rounded-full" />
                    Paid
                  </span>
                </div>

                <div className="flex justify-end">
                  <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
                    <Download size={16} />
                    Download Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* FOOTNOTE */}
          <p className="text-xs text-gray-500 mt-4">
            Showing all receipt records. For discrepancies, please contact the finance department.
          </p>
        </div>
      </main>
    </div>
  );
}