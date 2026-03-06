import { CreditCard, CheckCircle, AlertCircle, Info } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

/* ================= STUDENT FEES ================= */

export default function StudentFees() {
  const { open } = useSidebar();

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
            Fees
          </h1>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                Alex Johnson
              </p>
              <p className="text-xs text-gray-500">
                B.Tech CS • Sem 4
              </p>
            </div>

            <img
              src="https://i.pravatar.cc/40?img=14"
              alt="Student"
              className="w-9 h-9 rounded-full object-cover"
            />
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 px-6 pb-14 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="w-full max-w-[1200px]">
          {/* ================= FEE SUMMARY ================= */}
          <div className="bg-white border rounded-2xl p-6 mb-8">
            <h2 className="font-semibold text-gray-900 mb-6">
              Fee Summary
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* TOTAL */}
              <SummaryCard
                icon={<CreditCard size={18} />}
                label="Total Fee Amount"
                value="$12,500"
                iconBg="bg-blue-100 text-blue-600"
              />

              {/* PAID */}
              <SummaryCard
                icon={<CheckCircle size={18} />}
                label="Paid Amount"
                value="$0"
                iconBg="bg-green-100 text-green-600"
              />

              {/* PENDING */}
              <SummaryCard
                icon={<AlertCircle size={18} />}
                label="Pending Amount"
                value="$12,500"
                iconBg="bg-orange-100 text-orange-600"
                highlight
              />

              {/* STATUS */}
              <div className="bg-gray-50 rounded-xl p-5">
                <p className="text-sm text-gray-500 mb-2">
                  Fee Status
                </p>
                <span className="inline-block px-4 py-1.5 rounded-full
                  text-sm font-semibold bg-red-100 text-red-600">
                  UNPAID
                </span>
              </div>
            </div>
          </div>

          {/* ================= FEE DETAILS ================= */}
          <div className="bg-white border rounded-2xl">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">
                Fee Details
              </h2>

              <span className="flex items-center gap-2 text-sm
                bg-gray-100 px-3 py-1 rounded-lg text-gray-600">
                📅 Fall 2023
              </span>
            </div>

            <div className="px-6 py-6 grid grid-cols-1 md:grid-cols-4 gap-6 text-sm">
              <DetailItem label="Academic Year" value="2023-2024" />
              <DetailItem label="Semester" value="Semester 4" />
              <DetailItem label="Fee Type" value="Tuition Fee" />
              <DetailItem
                label="Due Date"
                value="Oct 15, 2023"
                danger
              />
            </div>

            <div className="px-6 py-5 border-t flex flex-col md:flex-row
              md:items-center md:justify-between gap-4">
              <div className="flex items-start gap-3 text-sm text-gray-500">
                <Info size={18} className="text-blue-600 mt-0.5" />
                <p>
                  Please clear your pending dues before the due date to avoid
                  any late fee penalties.
                </p>
              </div>

              <button
                className="flex items-center gap-2 bg-blue-600 text-white
                px-6 py-3 rounded-xl font-medium shadow
                hover:bg-blue-700 transition"
              >
                Pay Fees →
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function SummaryCard({ icon, label, value, iconBg, highlight }) {
  return (
    <div className="bg-gray-50 rounded-xl p-5">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${iconBg}`}>
        {icon}
      </div>
      <p className="text-sm text-gray-500 mb-1">
        {label}
      </p>
      <p
        className={`text-xl font-bold ${
          highlight ? "text-orange-600" : "text-gray-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function DetailItem({ label, value, danger }) {
  return (
    <div>
      <p className="text-xs uppercase text-gray-400 mb-1">
        {label}
      </p>
      <p
        className={`font-semibold ${
          danger ? "text-red-600" : "text-gray-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}