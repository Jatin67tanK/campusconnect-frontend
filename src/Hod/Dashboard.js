import React, { useState } from "react";
import {
  Users,
  UserCheck,
  Shield,
  IndianRupee,
  AlertCircle,
  MessageSquare,
  ChevronDown,
} from "lucide-react";
import { useEffect } from "react";
import api from "../api/axiosConfig";
import HodHeader from "../component/HodHead";
import { useSidebar } from "../Context/SidebarContext";

export default function Dashboard() {
  const { open } = useSidebar();
  const [activeNotice, setActiveNotice] = useState(null);
  // 1. Create a state to hold the stats object
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalFaculty: 0,
    totalAdmins: 0,
    feeStatusCounts: { PAID: 0, PENDING: 0 },
    unreadFeedback: 0
  });

  // 2. Fetch data from backend on component mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get("/hod/dashboard/stats");
        // We access .data.data because of your ResponseDTO structure
        if (response.data.status === "SUCCESS") {
          setStats(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      }
    };

    fetchDashboardData();
  }, []);



  // 1. Create a state to hold the live notices
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const response = await api.get("/hod/notices");
        if (response.data.status === "SUCCESS") {
          setNotices(response.data.data); // Update state with backend data
        }
      } catch (error) {
        console.error("Error loading notices:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, []);
  return (
    <main
      className={`pt-20 px-6 py-8 bg-gray-50 min-h-screen transition-all duration-300
        ${open ? "ml-1" : "ml-1"}`}
    >
      <HodHeader />

      {/* TITLE */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          HOD / Principal Dashboard
        </h1>
      </div>

      {/* ================= STATS (NOW DYNAMIC) ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        <StatCard
          title="TOTAL STUDENTS"
          value={stats.totalStudents}
          color="blue"
          icon={Users}
        />
        <StatCard
          title="TOTAL FACULTY"
          value={stats.totalFaculty}
          color="emerald"
          icon={UserCheck}
        />
        <StatCard
          title="TOTAL ADMINS"
          value={stats.totalAdmins}
          color="indigo"
          icon={Shield}
        />
        
        <StatCard
          title="FEES PAID COUNT"
          value={stats.feeStatusCounts?.PAID || 0}
          color="green"
          icon={IndianRupee}
        />
        <StatCard
          title="FEES UNPAID COUNT"
          value={stats.feeStatusCounts?.PENDING || 0}
          color="orange"
          icon={AlertCircle}
        />
        <StatCard
          title="UNREAD FEEDBACK"
          value={stats.unreadFeedback}
          color="rose"
          icon={MessageSquare}
        />
      </div>

      {/* ================= RECENT NOTICES ================= */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          Recent Notices
        </h3>

        {/* ================= RECENT NOTICES (DYNAMIC) ================= */}
        {/* <div> */}


        <div className="bg-white rounded-xl border shadow-sm divide-y">
          {loading ? (
            <p className="p-4 text-center text-gray-500 italic">Loading notices...</p>
          ) : notices.length > 0 ? (
            notices.map((notice, index) => (
              <div key={notice.id || index}> {/* Using ID from database if available */}
                {/* HEADER ROW */}
                <button
                  onClick={() => setActiveNotice(activeNotice === index ? null : index)}
                  className="w-full flex items-center justify-between px-4 py-4 text-left hover:bg-gray-50 transition"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {notice.noticeTitle} {/* Changed from notice.title */}
                    </p>
                    <p className="text-xs text-gray-500">
                      {/* 💡 Safely check for createdAt and format it */}
                      Posted on {notice.createdAt
                        ? new Date(notice.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })
                        : "Recently"}
                    </p>
                  </div>

                  <ChevronDown
                    size={18}
                    className={`text-gray-400 transition-transform
                ${activeNotice === index ? "rotate-180" : ""}`}
                  />
                </button>

                {/* EXPANDED CONTENT */}
                {activeNotice === index && (
                  <div className="px-6 pb-4 text-sm text-gray-600 border-t pt-2 bg-gray-50/50">
                    {notice.noticeContent} {/* Changed from notice.content */}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="p-4 text-center text-gray-500 italic">No official notices published yet.</p>
          )}
        </div>
      </div>
    </main>
  );
}

/* ================= STAT CARD ================= */

function StatCard({ title, value, color, icon: Icon }) {
  const colorMap = {
    blue: "bg-blue-100 text-blue-600",
    emerald: "bg-emerald-100 text-emerald-600",
    indigo: "bg-indigo-100 text-indigo-600",
    green: "bg-green-100 text-green-600",
    orange: "bg-orange-100 text-orange-600",
    rose: "bg-rose-100 text-rose-600",
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 flex items-center gap-4 hover:shadow-md transition">
      <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-500">{title}</p>
        <p className="text-xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
    </div>
  );
}
