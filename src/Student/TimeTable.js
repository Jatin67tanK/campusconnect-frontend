import { useState, useEffect } from "react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const COLORS = [
  "border-l-blue-500 text-blue-600 bg-blue-50",
  "border-l-emerald-500 text-emerald-600 bg-emerald-50",
  "border-l-violet-500 text-violet-600 bg-violet-50",
  "border-l-amber-500 text-amber-600 bg-amber-50",
  "border-l-rose-500 text-rose-600 bg-rose-50",
  "border-l-indigo-500 text-indigo-600 bg-indigo-50",
];

const subjectColor = (subjectId) => COLORS[(subjectId || 0) % COLORS.length];

const buildGrid = (schedule) => {
  const allEntries = Object.values(schedule).flat();
  const timeSlots  = [...new Set(allEntries.map((e) => e.timeSlot))].sort();
  const grid = {};
  timeSlots.forEach((slot) => {
    grid[slot] = {};
    DAYS.forEach((day) => {
      const dayEntries  = schedule[day] || [];
      grid[slot][day]   = dayEntries.find((e) => e.timeSlot === slot) || null;
    });
  });
  return { timeSlots, grid };
};

function SlotCard({ entry }) {
  if (!entry) return null;
  const color = subjectColor(entry.subjectId);
  return (
    <div className={`p-2.5 border-l-4 rounded-xl ${color}`}>
      <p className="font-bold text-gray-800 text-sm leading-tight">{entry.subjectName}</p>
      <p className="text-xs text-gray-500 mt-0.5">{entry.facultyName}</p>
      <p className="text-[10px] font-bold text-gray-400 mt-0.5 uppercase tracking-wide">
        {entry.roomNumber || "—"}
      </p>
    </div>
  );
}

export default function MyTimetable() {
  const { open } = useSidebar();

  const [classInfo, setClassInfo] = useState({ course: "", semester: "", section: "" });
  const [timeSlots, setTimeSlots] = useState([]);
  const [grid,      setGrid]      = useState({});
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        const res     = await api.get("/api/timetable/student/my-schedule");
        const payload = res.data?.data;
        const schedule = payload?.schedule || {};

        setClassInfo({
          course:   payload?.course   || "",
          semester: payload?.semester || "",
          section:  payload?.section  || "",
        });

        const { timeSlots, grid } = buildGrid(schedule);
        setTimeSlots(timeSlots);
        setGrid(grid);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load timetable");
      } finally {
        setLoading(false);
      }
    };
    fetchTimetable();
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">My Timetable</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Your weekly class schedule.
            </p>
          </div>
          {!loading && classInfo.course && (
            <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
              bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full px-4 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              {classInfo.course}
              {classInfo.semester ? ` · Sem ${classInfo.semester}` : ""}
              {classInfo.section  ? ` · Sec ${classInfo.section}`  : ""}
            </span>
          )}
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="px-8 py-8 flex flex-col gap-6">

          {/* PAGE TITLE */}
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">
              My Timetable
            </h2>
            <p className="text-sm text-gray-500 mt-1">Academic Year 2023–24</p>
          </div>

          {/* ── LOADING ── */}
          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-gray-200 shadow-sm p-6 animate-pulse">
              <div className="h-5 bg-gray-100 rounded w-1/3 mb-4" />
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-12 bg-gray-100 rounded-xl" />
                ))}
              </div>
            </div>

          /* ── ERROR ── */
          ) : error ? (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-rose-500 shadow-sm p-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100
                flex items-center justify-center mx-auto mb-4">
                <span className="text-rose-400 text-xl font-black">!</span>
              </div>
              <p className="font-bold text-gray-700 text-sm">{error}</p>
              <p className="text-gray-400 text-xs mt-1">Contact admin if the issue persists.</p>
            </div>

          /* ── TIMETABLE CARD ── */
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 border-t-4
              border-t-indigo-500 shadow-sm overflow-hidden">

              {/* Card header */}
              <div className="px-6 py-4 border-b border-gray-100 flex items-center
                justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  <h3 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                    Weekly Schedule
                  </h3>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {classInfo.course && (
                    <span className="text-[10px] font-bold border px-2.5 py-0.5 rounded-full
                      bg-indigo-50 text-indigo-600 border-indigo-200">
                      {classInfo.course}
                    </span>
                  )}
                  {classInfo.semester && (
                    <span className="text-[10px] font-bold border px-2.5 py-0.5 rounded-full
                      bg-violet-50 text-violet-600 border-violet-200">
                      Semester {classInfo.semester}
                    </span>
                  )}
                  {classInfo.section && (
                    <span className="text-[10px] font-bold border px-2.5 py-0.5 rounded-full
                      bg-emerald-50 text-emerald-600 border-emerald-200">
                      Section {classInfo.section}
                    </span>
                  )}
                </div>
              </div>

              {/* Empty state */}
              {timeSlots.length === 0 ? (
                <div className="py-16 text-center px-6">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100
                    flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">📅</span>
                  </div>
                  <p className="font-bold text-gray-600 text-sm">
                    No timetable found for your class.
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    Contact admin to set up the timetable.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">

                    {/* Table head */}
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="px-5 py-3 text-left w-36">
                          <p className="text-[10px] font-black text-gray-400
                            uppercase tracking-widest">
                            Time Slot
                          </p>
                        </th>
                        {DAYS.map((d) => (
                          <th key={d} className="px-3 py-3 text-left min-w-[150px]">
                            <p className="text-[10px] font-black text-gray-400
                              uppercase tracking-widest">
                              {d}
                            </p>
                          </th>
                        ))}
                      </tr>
                    </thead>

                    {/* Table body */}
                    <tbody>
                      {timeSlots.map((slot, i) => (
                        <tr
                          key={slot}
                          className={`border-b border-gray-100 transition-colors duration-150
                            hover:bg-gray-50/60
                            ${i === timeSlots.length - 1 ? "border-none" : ""}`}
                        >
                          {/* Time slot cell */}
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-3 py-1.5 rounded-xl
                              bg-gray-100 text-xs font-black text-gray-600">
                              {slot}
                            </span>
                          </td>

                          {/* Day cells */}
                          {DAYS.map((day) => (
                            <td key={day} className="px-3 py-3">
                              {grid[slot]?.[day]
                                ? <SlotCard entry={grid[slot][day]} />
                                : <div className="h-full flex items-center justify-center py-2">
                                    <span className="text-gray-200 text-lg font-black">—</span>
                                  </div>
                              }
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Card footer */}
              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50
                flex items-center justify-between flex-wrap gap-2">
                <p className="text-xs text-gray-400 font-medium">
                  Timetable is read-only. Contact admin for schedule changes.
                </p>
                <p className="text-xs text-gray-400 font-medium">
                  Last updated: {new Date().toLocaleDateString("en-IN", {
                    day: "numeric", month: "short", year: "numeric",
                  })}
                </p>
              </div>
            </div>
          )}

         
        </div>
      </main>
    </div>
  );
}