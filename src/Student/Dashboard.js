import { useEffect, useState } from "react";
import {
  MdCalendarToday,
  MdPayments,
  MdAssessment,
  MdCampaign,
  MdAssignment,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function StudentDashboard() {
  const { open } = useSidebar();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("student/dashboard")
      .then((r) => setData(r.data.data))
      .catch((err) => console.error("Dashboard fetch failed", err))
      .finally(() => setLoading(false));
  }, []);

  const feeStatus = data?.feeStatus || "N/A";
  const feePaid   = feeStatus === "PAID";
  const feeColor  = feePaid ? "text-emerald-600" : "text-rose-500";
  const feeSub    = feePaid
    ? "All dues cleared"
    : `₹${data?.feeAmount?.toFixed(2) || "0"} pending`;

  const attendancePct = data?.attendancePercent ?? 0;
  const attendanceOk  = attendancePct >= 75;

  return (
    <div className="min-h-screen bg-[#F4F6FB] overflow-x-hidden font-sans">

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">
              Student Dashboard
            </h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Welcome back — here's your academic overview.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-800 leading-tight">
                {data?.studentName || "Student"}
              </p>
              <p className="text-xs text-gray-400">
                {data?.course || "B.Tech"} · {data?.department || "CS"} · Sem {data?.semester || "—"}
              </p>
            </div>
            <div className="w-9 h-9 rounded-full ring-2 ring-indigo-200
              bg-indigo-100 text-indigo-600 flex items-center justify-center
              text-sm font-black">
              {data?.studentName?.charAt(0)?.toUpperCase() || "S"}
            </div>
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className={`transition-all duration-300 pt-16 min-h-screen flex flex-col
        ${open ? "ml-64" : "ml-20"}`}>
        <div className="flex-1 flex flex-col px-8 py-8 gap-8">

          {/* GREETING STRIP */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Good Morning, {data?.studentName?.split(" ")[0] || "Student"} 👋
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Semester {data?.semester || "—"} · Academic Year 2023–24
              </p>
            </div>
            <span className="hidden sm:inline-flex items-center gap-2 text-xs font-medium
              bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full px-4 py-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              Live Data
            </span>
          </div>

          {/* DASHBOARD CARDS */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
              {[...Array(5)].map((_, i) => (
                <div key={i}
                  className="bg-white rounded-2xl border border-gray-200 border-t-4
                    border-t-gray-200 p-6 h-44 animate-pulse shadow-sm" />
              ))}
            </div>
          ) : (
            <div className={`grid gap-6 grid-cols-1 sm:grid-cols-2
              ${open ? "xl:grid-cols-4" : "lg:grid-cols-4"}`}>

              {/* ATTENDANCE */}
              <DashboardCard
                icon={<MdCalendarToday size={26} />}
                iconBg="bg-indigo-100 text-indigo-600"
                accentColor="indigo"
                label="ATTENDANCE"
                value={`${attendancePct}%`}
                sub={`${data?.presentClasses ?? 0} / ${data?.totalClasses ?? 0} classes`}
                subColor={attendanceOk ? "text-emerald-600" : "text-rose-500"}
                badge={{
                  text: attendanceOk ? "On Track" : "Needs Improvement",
                  color: attendanceOk ? "green" : "yellow",
                }}
                progress={attendancePct}
              />

              {/* FEES */}
              <DashboardCard
                icon={<MdPayments size={26} />}
                iconBg="bg-rose-100 text-rose-500"
                accentColor="rose"
                label="FEES"
                value={feeStatus}
                sub={feeSub}
                subColor={feeColor}
                badge={{
                  text: feePaid ? "Cleared" : "Action Required",
                  color: feePaid ? "green" : "red",
                }}
              />

              {/* RESULTS */}
              <DashboardCard
                icon={<MdAssessment size={26} />}
                iconBg="bg-emerald-100 text-emerald-600"
                accentColor="emerald"
                label="RESULTS"
                value={data?.resultsEntered ? "Declared" : "Pending"}
                sub={data?.resultsEntered ? "Results are available" : "Not entered yet"}
                subColor={data?.resultsEntered ? "text-emerald-600" : "text-gray-400"}
                badge={{
                  text: data?.resultsEntered ? "New" : "Awaited",
                  color: data?.resultsEntered ? "green" : "yellow",
                }}
              />

              {/* LATEST NOTICE */}
              <DashboardCard
                icon={<MdCampaign size={26} />}
                iconBg="bg-violet-100 text-violet-600"
                accentColor="violet"
                label="LATEST NOTICE"
                value="Notice"
                sub={data?.latestNoticeTitle || "No notices yet"}
                badge={{ text: data?.latestNoticeCreated ? "New" : "—", color: "purple" }}
                footer={
                  data?.latestNoticeCreated
                    ? new Date(data.latestNoticeCreated).toLocaleDateString("en-IN")
                    : ""
                }
              />

              {/* ASSIGNMENTS */}
              <DashboardCard
                icon={<MdAssignment size={26} />}
                iconBg="bg-amber-100 text-amber-600"
                accentColor="amber"
                label="ASSIGNMENTS"
                value={`${data?.assignmentCount ?? 0}`}
                sub="Assignments available"
                badge={{
                  text: (data?.assignmentCount ?? 0) > 0 ? "Pending" : "All Done",
                  color: (data?.assignmentCount ?? 0) > 0 ? "yellow" : "green",
                }}
              />
            </div>
          )}

          {/* QUICK STATS ROW */}
          {!loading && (
            <div className={`grid gap-6 grid-cols-1
              ${open ? "md:grid-cols-3" : "sm:grid-cols-3"}`}>
              <StatCard
                label="CGPA"
                value={data?.cgpa ? data.cgpa.toFixed(1) : "—"}
                caption="Out of 10"
                color="indigo"
              />
              <StatCard
                label="Subjects"
                value={data?.subjectCount ?? "—"}
                caption="Enrolled this semester"
                color="emerald"
              />
              <StatCard
                label="Assignments"
                value={
                  (data?.assignmentCount ?? 0) > 0
                    ? `${data.assignmentCount} Pending`
                    : "All Done"
                }
                caption="Submit before deadline"
                color="rose"
              />
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

/* ── COLOR MAPS ── */
const badgeColorMap = {
  yellow: "bg-yellow-50 text-yellow-600 border-yellow-200",
  red:    "bg-rose-50 text-rose-500 border-rose-200",
  green:  "bg-emerald-50 text-emerald-600 border-emerald-200",
  purple: "bg-violet-50 text-violet-600 border-violet-200",
};

const accentBorderMap = {
  indigo:  "border-t-indigo-500",
  rose:    "border-t-rose-500",
  emerald: "border-t-emerald-500",
  violet:  "border-t-violet-500",
  amber:   "border-t-amber-400",
};

const progressColorMap = {
  indigo:  "bg-indigo-500",
  rose:    "bg-rose-500",
  emerald: "bg-emerald-500",
  violet:  "bg-violet-500",
  amber:   "bg-amber-400",
};

/* ── DASHBOARD CARD ── */
function DashboardCard({
  icon, iconBg, accentColor = "indigo",
  label, value, sub, subColor = "text-gray-500",
  badge, footer, progress,
}) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-200 border-t-4
      ${accentBorderMap[accentColor]}
      p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5
      transition-all duration-200 flex flex-col gap-3 relative overflow-hidden`}>

      {/* Decorative blob */}
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full
        bg-gray-50 opacity-60 pointer-events-none" />

      {/* Icon + badge */}
      <div className="flex items-start justify-between">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
          {icon}
        </div>
        {badge && badge.text !== "—" && (
          <span className={`text-[10px] font-semibold border rounded-full
            px-2.5 py-0.5 leading-tight ${badgeColorMap[badge.color]}`}>
            {badge.text}
          </span>
        )}
      </div>

      {/* Label */}
      <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mt-1">
        {label}
      </p>

      {/* Value */}
      <p className="text-3xl font-extrabold text-gray-900 leading-none tracking-tight">
        {value}
      </p>

      {/* Sub */}
      <p className={`text-sm font-medium ${subColor}`}>{sub}</p>

      {/* Progress bar */}
      {progress !== undefined && (
        <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
          <div
            className={`h-1.5 rounded-full transition-all duration-700
              ${progressColorMap[accentColor]}`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      )}

      {/* Footer */}
      {footer && (
        <p className="text-xs text-gray-400 mt-auto pt-2 border-t border-gray-100">
          {footer}
        </p>
      )}
    </div>
  );
}

/* ── STAT CARD ── */
const statColorMap = {
  indigo:  { bg: "bg-indigo-50",  text: "text-indigo-600",  dot: "bg-indigo-400"  },
  emerald: { bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-400" },
  rose:    { bg: "bg-rose-50",    text: "text-rose-500",    dot: "bg-rose-400"    },
};

function StatCard({ label, value, caption, color = "indigo" }) {
  const c = statColorMap[color];
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm
      hover:shadow-md hover:-translate-y-0.5 transition-all duration-200
      flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.bg}`}>
        <span className={`w-3 h-3 rounded-full ${c.dot}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-bold text-gray-400 tracking-widest uppercase truncate">
          {label}
        </p>
        <p className={`text-xl font-extrabold leading-tight ${c.text}`}>{value}</p>
        <p className="text-xs text-gray-400 truncate">{caption}</p>
      </div>
    </div>
  );
}