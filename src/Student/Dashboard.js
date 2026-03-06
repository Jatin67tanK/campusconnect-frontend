import {
  MdCalendarToday,
  MdPayments,
  MdAssessment,
  MdCampaign,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";

/* ================= STUDENT DASHBOARD ================= */

export default function StudentDashboard() {
  const { open } = useSidebar();

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b
        transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-6 flex items-center justify-between">
          {/* LEFT */}
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Student Dashboard
            </h1>
            <p className="text-sm text-gray-500 hidden sm:block">
              Welcome back, here's an overview of your academic status.
            </p>
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">
                Alex Johnson
              </p>
              <p className="text-xs text-gray-500">
                B.Tech - CS (Sem 5)
              </p>
            </div>
            <img
              src="https://i.pravatar.cc/40?img=12"
              alt="Student"
              className="w-9 h-9 rounded-full"
            />
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 px-6 pb-14 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        {/* ===== CENTERED CONTENT ===== */}
        <div className="max-w-[1400px] mx-auto w-full">
          {/* ================= DASHBOARD CARDS ================= */}
          <div
            className={`
              grid gap-6
              sm:grid-cols-2
              ${
                open
                  ? "lg:grid-cols-4"
                  : "md:grid-cols-4"
              }
            `}
          >
            {/* ===== ATTENDANCE ===== */}
            <DashboardCard
              icon={<MdCalendarToday size={22} />}
              iconBg="bg-indigo-100 text-indigo-600"
              label="ATTENDANCE"
              value="82%"
              sub="this sem"
            />

            {/* ===== FEES ===== */}
            <DashboardCard
              icon={<MdPayments size={22} />}
              iconBg="bg-orange-100 text-orange-600"
              label="FEES"
              value="Unpaid"
              sub="Due date: Oct 30, 2023"
              subColor="text-red-500"
            />

            {/* ===== RESULTS ===== */}
            <DashboardCard
              icon={<MdAssessment size={22} />}
              iconBg="bg-green-100 text-green-600"
              label="RESULTS"
              value="View Latest"
              sub="Semester 4 results declared"
            />

            {/* ===== NOTICES ===== */}
            <DashboardCard
              icon={<MdCampaign size={22} />}
              iconBg="bg-purple-100 text-purple-600"
              label="NOTICES"
              value="Mid-Semester"
              sub="Exam Schedule Updated"
              footer="Posted 2 hours ago"
            />
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= CARD COMPONENT ================= */

function DashboardCard({
  icon,
  iconBg,
  label,
  value,
  sub,
  subColor = "text-gray-500",
  footer,
}) {
  return (
    <div className="bg-white rounded-2xl border p-6 shadow-sm relative overflow-hidden">
      {/* Decorative corner */}
      <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-gray-50" />

      {/* ICON */}
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${iconBg}`}
      >
        {icon}
      </div>

      {/* CONTENT */}
      <p className="text-xs font-semibold text-gray-500 tracking-wide">
        {label}
      </p>

      <p className="text-3xl font-bold text-gray-900 mt-2">
        {value}
      </p>

      <p className={`text-sm mt-1 ${subColor}`}>
        {sub}
      </p>

      {footer && (
        <p className="text-xs text-gray-400 mt-4">
          {footer}
        </p>
      )}
    </div>
  );
}