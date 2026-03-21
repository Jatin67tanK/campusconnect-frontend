import { useEffect, useState } from "react";
import { MdCalendarToday, MdPayments, MdAssessment, MdCampaign, MdAssignment } from "react-icons/md";
import api from "../api/axiosConfig";

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("student/dashboard")
      .then((r) => setData(r.data.data))
      .catch((err) => console.error("Dashboard fetch failed", err))
      .finally(() => setLoading(false));
  }, []);

  const feeStatus = data?.feeStatus || "N/A";
  const feePaid = feeStatus === "PAID";
  const feeColor = feePaid ? "text-green-600" : "text-red-500";
  const feeSub = feePaid ? "All dues cleared" : `₹${data?.feeAmount?.toFixed(2) || "0"} pending`;

  return (
    <div className="space-y-8">
      {/* PAGE TITLE FOR MOBILE/DESKTOP */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 text-sm">Welcome back, {data?.studentName || "Student"}</p>
      </div>

      {loading ? (
        /* SKELETON GRID */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 h-40 animate-pulse shadow-sm" />
          ))}
        </div>
      ) : (
        /* RESPONSIVE CARD GRID */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <DashboardCard
            icon={<MdCalendarToday size={22} />}
            iconBg="bg-indigo-50 text-indigo-600"
            label="ATTENDANCE"
            value={`${data?.attendancePercent ?? 0}%`}
            sub={`${data?.presentClasses ?? 0} / ${data?.totalClasses ?? 0} classes`}
            subColor={data?.attendancePercent >= 75 ? "text-green-600" : "text-red-500"}
          />

          <DashboardCard
            icon={<MdPayments size={22} />}
            iconBg="bg-orange-50 text-orange-600"
            label="FEES"
            value={feeStatus}
            sub={feeSub}
            subColor={feeColor}
          />

          <DashboardCard
            icon={<MdAssessment size={22} />}
            iconBg="bg-green-50 text-green-600"
            label="RESULTS"
            value={data?.resultsEntered ? "Declared" : "Pending"}
            sub={data?.resultsEntered ? "Results are available" : "Not entered yet"}
            subColor={data?.resultsEntered ? "text-green-600" : "text-gray-400"}
          />

          <DashboardCard
            icon={<MdCampaign size={22} />}
            iconBg="bg-purple-50 text-purple-600"
            label="LATEST NOTICE"
            value="Notice"
            sub={data?.latestNoticeTitle || "No notices yet"}
            footer={data?.latestNoticeCreated ? new Date(data.latestNoticeCreated).toLocaleDateString("en-IN") : ""}
          />

          <DashboardCard
            icon={<MdAssignment size={22} />}
            iconBg="bg-blue-50 text-blue-600"
            label="ASSIGNMENTS"
            value={`${data?.assignmentCount ?? 0}`}
            sub="assignments available"
          />
        </div>
      )}
    </div>
  );
}

/* REUSABLE CARD COMPONENT */
function DashboardCard({ icon, iconBg, label, value, sub, subColor = "text-gray-500", footer }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow duration-300">
      {/* Decorative background circle */}
      <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-gray-50 group-hover:bg-gray-100 transition-colors" />
      
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 relative z-10 ${iconBg}`}>
        {icon}
      </div>
      
      <div className="relative z-10">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</p>
        <p className="text-2xl font-black text-gray-800 mt-2">{value}</p>
        <p className={`text-sm font-medium mt-1 ${subColor}`}>{sub}</p>
        {footer && (
           <div className="mt-4 pt-4 border-t border-gray-50">
             <p className="text-xs text-gray-400 font-medium">{footer}</p>
           </div>
        )}
      </div>
    </div>
  );
}