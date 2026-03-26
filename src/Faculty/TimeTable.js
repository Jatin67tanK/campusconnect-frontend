import { useState, useEffect } from "react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const COLORS = [
  "border-blue-500 text-blue-600 bg-blue-50",
  "border-emerald-500 text-emerald-600 bg-emerald-50",
  "border-violet-500 text-violet-600 bg-violet-50",
  "border-amber-500 text-amber-600 bg-amber-50",
  "border-rose-500 text-rose-600 bg-rose-50",
  "border-indigo-500 text-indigo-600 bg-indigo-50",
];

const subjectColor = (subjectId) => COLORS[(subjectId || 0) % COLORS.length];

/**
 * Backend returns: { facultyName, schedule: { "Mon": [TimetableDTO], "Tue": [...] } }
 * TimetableDTO flat fields: subjectName, subjectId, course, semester, section,
 *   dayOfWeek, timeSlot, roomNumber, facultyName
 *
 * This builds: { "09:00 - 10:00": { Mon: dto|null, Tue: dto|null, ... } }
 */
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
    <div className={`p-2.5 border-l-4 rounded-lg ${color}`}>
      <p className="font-semibold text-gray-800 text-sm leading-tight">{entry.subjectName}</p>
      <p className="text-xs text-gray-500 mt-0.5">
        {entry.course} · Sem {entry.semester} · Sec {entry.section}
      </p>
      <p className="text-xs font-medium mt-0.5">{entry.roomNumber || "—"}</p>
    </div>
  );
}

export default function MyTeachingTimetable() {
  const { open } = useSidebar();

  const [facultyName, setFacultyName] = useState("");
  const [timeSlots,   setTimeSlots]   = useState([]);
  const [grid,        setGrid]        = useState({});
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        // GET /api/timetable/faculty/my-schedule
        // Spring Security reads the JWT and resolves username automatically
        const res      = await api.get("/api/timetable/faculty/my-schedule");
        const payload  = res.data?.data;            // { facultyName, schedule }
        const schedule = payload?.schedule || {};

        setFacultyName(payload?.facultyName || "");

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

  if (loading) return (
    <main className={`pt-24 px-6 pb-14 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
      <p className="text-gray-400 p-6">Loading timetable…</p>
    </main>
  );

  if (error) return (
    <main className={`pt-24 px-6 pb-14 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
      <div className="p-6">
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      </div>
    </main>
  );

  return (
    <main className={`pt-24 px-6 pb-14 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
      <div className="p-6">
        <div className="bg-white rounded-xl border shadow-sm p-6 space-y-6">

          {/* Header */}
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">My Teaching Timetable</h1>
            <p className="text-sm text-blue-600">{facultyName}</p>
          </div>

          {timeSlots.length === 0 ? (
            <div className="py-16 text-center text-gray-400">
              <p className="font-medium">No schedule assigned yet.</p>
              <p className="text-xs mt-1">Contact admin to set up your timetable.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="text-gray-500 border-b bg-gray-50">
                    <th className="p-3 text-left font-medium w-36">TIME SLOT</th>
                    {DAYS.map((d) => (
                      <th key={d} className="p-3 text-left font-medium">{d.toUpperCase()}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timeSlots.map((slot) => (
                    <tr key={slot} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium text-gray-700 whitespace-nowrap">{slot}</td>
                      {DAYS.map((day) => (
                        <td key={day} className="p-3 min-w-[150px]">
                          <SlotCard entry={grid[slot]?.[day]} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-between text-xs text-gray-400 pt-3 border-t">
            <span>Timetable is read-only. Contact admin for schedule changes.</span>
            <span>Last updated: {new Date().toLocaleDateString()}</span>
          </div>

        </div>
      </div>
    </main>
  );
}