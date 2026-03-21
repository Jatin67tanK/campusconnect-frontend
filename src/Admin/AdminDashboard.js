import { useEffect, useState } from "react";
import axios from "axios";
import { Users, UserCheck, IndianRupee, AlertTriangle } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

const quickActions = [
  { label: "Add Student", icon: Users },
  { label: "Add Faculty", icon: UserCheck },
  { label: "Post Notice", icon: AlertTriangle },
  { label: "Manage Fees", icon: IndianRupee },
];

export default function AdminDashboard() {
  const { open } = useSidebar();
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
        
        const res = await axios.get("http://localhost:8080/admin/dashboard", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDashboardData(res.data.data); // ResponseDTO wraps in .data
      } catch (err) {
        console.error("Dashboard fetch failed:", err);
      }
    };
    fetchDashboard();
  }, []);

  const stats = [
    { label: "TOTAL STUDENTS",    value: dashboardData?.totalStudents ?? "...", icon: Users,         color: "blue"   },
    { label: "TOTAL FACULTY",     value: dashboardData?.totalFaculty  ?? "...", icon: UserCheck,     color: "purple" },
    { label: "FEE PENDING",       value: dashboardData?.pendingFees   ?? "...", icon: IndianRupee,   color: "amber"  },
    { label: "TOTAL NOTICES",     value: dashboardData?.totalNotices  ?? "...", icon: AlertTriangle, color: "red"    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b
        transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-8 flex items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <p className="text-sm text-gray-500 hidden sm:block">
              Central control panel for academics and administration operations
            </p>
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-10 px-0 pb-8 transition-all duration-300
        ${open ? "ml-0" : "ml-0"}`}
      >
        {/* ===== STATS ===== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {stats.map((item) => (
            <StatCard key={item.label} {...item} />
          ))}
        </div>

        {/* ===== QUICK ACTIONS ===== */}
        <div className="mt-10">
          <h2 className="text-base font-semibold text-gray-800 mb-4">
            Quick Actions
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {quickActions.map((item) => (
              <QuickActionCard key={item.label} {...item} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= STAT CARD ================= */

function StatCard({ label, value, icon: Icon, color }) {
  const colorMap = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="bg-white rounded-xl border p-5 relative">
      <div
        className={`absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center ${colorMap[color]}`}
      >
        <Icon size={18} />
      </div>

      <p className="text-xs font-semibold text-gray-500 tracking-wide">
        {label}
      </p>

      <p className="text-2xl font-bold text-gray-900 mt-3">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

/* ================= QUICK ACTION CARD ================= */

function QuickActionCard({ label, icon: Icon }) {
  return (
    <button
      className="bg-white rounded-xl border p-6
      flex flex-col items-center justify-center
      hover:bg-gray-50 transition"
    >
      <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600
        flex items-center justify-center mb-3">
        <Icon size={20} />
      </div>

      <p className="text-sm font-semibold text-gray-800 text-center">
        {label}
      </p>
    </button>
  );
}
