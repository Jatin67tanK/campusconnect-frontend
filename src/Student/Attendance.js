import { useEffect, useState } from "react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function StudentAttendance() {
  const { open } = useSidebar();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    api.get("student/attendance")
      .then((r) => setData(r.data.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load attendance"))
      .finally(() => setLoading(false));
  }, []);

  const subjects      = data?.subjects      || [];
  const overallPct    = data?.overallPercent ?? 0;
  const overallStatus = data?.overallStatus  || "";

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center">
          <h1 className="text-xl font-bold text-gray-900">Attendance</h1>
        </div>
      </header>

      <main className={`pt-24 px-6 pb-14 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="w-full max-w-[1200px]">

          {loading ? (
            <div className="space-y-4">
              <div className="bg-white border rounded-2xl p-6 h-28 animate-pulse"><div className="h-4 bg-gray-100 rounded w-1/3" /></div>
              <div className="bg-white border rounded-2xl p-6 h-64 animate-pulse" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-600 text-sm">{error}</div>
          ) : (
            <>
              {/* OVERALL CARD */}
              <div className="bg-white border rounded-2xl p-6 mb-8">
                <p className="text-xs uppercase tracking-wide text-gray-400 font-semibold">Overall Attendance</p>
                <div className="flex items-center gap-4 mt-3">
                  <span className={`text-4xl font-bold ${overallPct >= 75 ? "text-blue-600" : "text-red-600"}`}>
                    {overallPct}%
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${overallPct >= 75 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                    {overallStatus}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-2">Current Semester Aggregate</p>
              </div>

              {/* SUBJECT TABLE */}
              {subjects.length === 0 ? (
                <div className="bg-white border rounded-2xl p-12 text-center text-gray-400">
                  <p className="text-lg font-medium">No attendance records found</p>
                  <p className="text-sm mt-1">Attendance will appear once classes are recorded</p>
                </div>
              ) : (
                <div className="bg-white border rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b">
                    <h2 className="font-semibold text-gray-900">Subject-Wise Details</h2>
                  </div>

                  {/* TABLE HEADER */}
                  <div className="grid grid-cols-12 px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide border-b">
                    <div className="col-span-4">Subject Name</div>
                    <div className="col-span-2">Total Lectures</div>
                    <div className="col-span-2">Attended</div>
                    <div className="col-span-3">Percentage</div>
                    <div className="col-span-1 text-right">Status</div>
                  </div>

                  {subjects.map((s) => {
                    const isShort = s.percent < 75;
                    return (
                      <div key={s.subjectId} className="grid grid-cols-12 px-6 py-4 items-center border-b last:border-none">
                        <div className="col-span-4 font-medium text-gray-900">{s.subjectName}</div>
                        <div className="col-span-2 text-gray-700">{s.total}</div>
                        <div className="col-span-2 text-gray-700">{s.attended}</div>
                        <div className="col-span-3">
                          <div className="flex items-center gap-3">
                            <span className={`text-sm font-semibold ${isShort ? "text-red-600" : "text-gray-900"}`}>
                              {s.percent}%
                            </span>
                            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${isShort ? "bg-red-500" : "bg-blue-600"}`}
                                style={{ width: `${s.percent}%` }}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="col-span-1 text-right">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${isShort ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}`}>
                            {s.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}