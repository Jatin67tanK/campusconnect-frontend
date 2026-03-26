import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // 1. Import useNavigate
import axios from "axios";
import { Users, UserCheck, IndianRupee, AlertTriangle } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

// Added 'path' to each action
const quickActions = [
  { label: "Add Student", icon: Users, path: "/admin/studentmanagement" },
  { label: "Add Faculty", icon: UserCheck, path: "/admin/facultymanagement" },
  { label: "Post Notice", icon: AlertTriangle, path: "/admin/noticemanagement" },
  { label: "Manage Fees", icon: IndianRupee, path: "/admin/feemanagement" },
];

export default function AdminDashboard() {
  const { open } = useSidebar();
  const navigate = useNavigate(); // 2. Initialize navigate
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:8080/admin/dashboard", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDashboardData(res.data.data);
      } catch (err) {
        console.error("Dashboard fetch failed:", err);
      }
    };
    fetchDashboard();
  }, []);

  // Added 'path' to stats for better UX
  const stats = [
    { label: "TOTAL STUDENTS", value: dashboardData?.totalStudents ?? "...", icon: Users, color: "blue", path: "/admin/studentmanagement" },
    { label: "TOTAL FACULTY", value: dashboardData?.totalFaculty ?? "...", icon: UserCheck, color: "purple", path: "/admin/facultymanagement" },
    { label: "FEE PENDING", value: dashboardData?.pendingFees ?? "...", icon: IndianRupee, color: "amber", path: "/admin/feemanagement" },
    { label: "TOTAL NOTICES", value: dashboardData?.totalNotices ?? "...", icon: AlertTriangle, color: "red", path: "/admin/noticemanagement" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-500 hidden sm:block">Central control panel for academics and administration</p>
          </div>
        </div>
      </header>

      <main className="pt-24 px-8 pb-8">
        {/* ===== STATS ===== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {stats.map((item) => (
            <StatCard key={item.label} {...item} onClick={() => navigate(item.path)} />
          ))}
        </div>

        {/* ===== QUICK ACTIONS ===== */}
        <div className="mt-10">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {quickActions.map((item) => (
              <QuickActionCard key={item.label} {...item} onClick={() => navigate(item.path)} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= STAT CARD ================= */

function StatCard({ label, value, icon: Icon, color, onClick }) {
  const colorMap = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-xl border p-5 relative cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className={`absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
        <Icon size={18} />
      </div>
      <p className="text-xs font-semibold text-gray-500 tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-3">{value.toLocaleString()}</p>
    </div>
  );
}

/* ================= QUICK ACTION CARD ================= */

function QuickActionCard({ label, icon: Icon, onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl border p-6 flex flex-col items-center justify-center hover:bg-blue-50 hover:border-blue-200 transition group"
    >
      <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 group-hover:bg-white flex items-center justify-center mb-3 transition">
        <Icon size={20} />
      </div>
      <p className="text-sm font-semibold text-gray-800 text-center">{label}</p>
    </button>
  );
}