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
  const isOverallGood = overallPct >= 75;

  return (
    <div className="min-h-screen bg-[#F4F6FB] overflow-x-hidden font-sans">

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">Attendance</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Your subject-wise attendance overview.
            </p>
          </div>
          <span className={`hidden sm:inline-flex items-center gap-2 text-xs font-bold
            rounded-full px-4 py-1.5 border
            ${isOverallGood
              ? "bg-emerald-50 text-emerald-600 border-emerald-200"
              : "bg-rose-50 text-rose-500 border-rose-200"}`}>
            <span className={`w-1.5 h-1.5 rounded-full animate-pulse
              ${isOverallGood ? "bg-emerald-500" : "bg-rose-500"}`} />
            {overallPct}% Overall
          </span>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className={`transition-all duration-300 pt-16 min-h-screen flex flex-col
        ${open ? "ml-64" : "ml-20"}`}>
        <div className="flex-1 flex flex-col px-8 py-8 gap-6">

          {/* PAGE TITLE */}
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Attendance
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {subjects.length} subjects · Academic Year 2023–24
              </p>
            </div>
            {!isOverallGood && !loading && (
              <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
                bg-rose-50 text-rose-500 border border-rose-200 rounded-full px-4 py-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                Below 75% — Needs Improvement
              </span>
            )}
          </div>

          {/* ── LOADING ── */}
          {loading ? (
            <div className="flex flex-col gap-4">
              {/* Overall card skeleton */}
              <div className="bg-white rounded-2xl border border-gray-200 border-t-4
                border-t-gray-200 p-6 h-32 animate-pulse shadow-sm" />
              {/* Row skeletons */}
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-gray-200
                  border-t-4 border-t-gray-200 p-6 h-28 animate-pulse shadow-sm" />
              ))}
            </div>

          /* ── ERROR ── */
          ) : error ? (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6
              text-rose-600 text-sm font-medium">
              {error}
            </div>

          ) : (
            <>
              {/* ── OVERALL CARD ── */}
              <div className={`bg-white rounded-2xl border border-gray-200 border-t-4 shadow-sm
                ${isOverallGood ? "border-t-emerald-500" : "border-t-rose-500"}`}>
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full
                    ${isOverallGood ? "bg-emerald-500" : "bg-rose-500"}`} />
                  <h3 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                    Overall Attendance
                  </h3>
                </div>
                <div className="p-6 flex flex-col sm:flex-row sm:items-center gap-6">
                  {/* Big percentage */}
                  <div className="flex items-center gap-4">
                    <span className={`text-5xl font-black tracking-tight
                      ${isOverallGood ? "text-emerald-600" : "text-rose-500"}`}>
                      {overallPct}%
                    </span>
                    <div>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5
                        rounded-full text-xs font-bold border
                        ${isOverallGood
                          ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                          : "bg-rose-50 text-rose-500 border-rose-200"}`}>
                        <span className={`w-1.5 h-1.5 rounded-full
                          ${isOverallGood ? "bg-emerald-500" : "bg-rose-500"}`} />
                        {overallStatus}
                      </span>
                      <p className="text-xs text-gray-400 mt-1.5 font-medium">
                        Current Semester Aggregate
                      </p>
                    </div>
                  </div>
                  {/* Overall progress bar */}
                  <div className="flex-1">
                    <div className="flex justify-between text-[10px] font-bold
                      text-gray-400 uppercase tracking-widest mb-2">
                      <span>Progress</span>
                      <span>{overallPct}%</span>
                    </div>
                    <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700
                          ${isOverallGood ? "bg-emerald-500" : "bg-rose-500"}`}
                        style={{ width: `${Math.min(overallPct, 100)}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1.5">
                      Minimum required: <span className="font-bold text-gray-600">75%</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* ── SUBJECT CARDS ── */}
              {subjects.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 border-t-4
                  border-t-indigo-500 shadow-sm p-16 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100
                    flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">📋</span>
                  </div>
                  <p className="font-bold text-gray-600 text-sm">No attendance records found</p>
                  <p className="text-gray-400 text-xs mt-1">
                    Attendance will appear once classes are recorded.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {subjects.map((s, i) => {
                    const isShort  = s.percent < 75;
                    return (
                      <div
                        key={s.subjectId ?? i}
                        className={`bg-white rounded-2xl border border-gray-200 border-t-4
                          shadow-sm hover:shadow-md transition-shadow duration-200
                          ${isShort ? "border-t-rose-500" : "border-t-indigo-500"}`}
                      >
                        <div className="p-6 flex flex-col md:flex-row
                          md:items-center md:justify-between gap-5">

                          {/* LEFT */}
                          <div className="flex-1 min-w-0">
                            {/* Title + urgent tag */}
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h2 className="font-bold text-gray-900 text-base leading-snug">
                                {s.subjectName}
                              </h2>
                              {isShort && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5
                                  rounded-full text-[10px] font-bold
                                  bg-rose-50 text-rose-500 border border-rose-200">
                                  <span className="w-1 h-1 rounded-full bg-rose-500 animate-pulse" />
                                  Low Attendance
                                </span>
                              )}
                            </div>

                            {/* Meta grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                              <AttendanceItem label="Total Lectures" value={s.total}    />
                              <AttendanceItem label="Attended"       value={s.attended} />
                              <AttendanceItem
                                label="Percentage"
                                value={`${s.percent}%`}
                                danger={isShort}
                              />
                              <AttendanceItem
                                label="Status"
                                value={s.status}
                                danger={isShort}
                              />
                            </div>
                          </div>

                          {/* RIGHT — mini progress */}
                          <div className="shrink-0 w-full md:w-36">
                            <div className="flex justify-between text-[10px] font-bold
                              text-gray-400 uppercase tracking-widest mb-2">
                              <span>Progress</span>
                              <span className={isShort ? "text-rose-500" : "text-indigo-600"}>
                                {s.percent}%
                              </span>
                            </div>
                            <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-700
                                  ${isShort ? "bg-rose-500" : "bg-indigo-500"}`}
                                style={{ width: `${Math.min(s.percent, 100)}%` }}
                              />
                            </div>
                          </div>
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

/* ── ATTENDANCE META ITEM ── */
function AttendanceItem({ label, value, danger }) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
        {label}
      </p>
      <p className={`text-sm font-semibold ${danger ? "text-rose-500" : "text-gray-800"}`}>
        {value}
      </p>
    </div>
  );
}