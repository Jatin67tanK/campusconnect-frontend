import React, { useState, useEffect } from "react";
import api from "../api/axiosConfig";
import { useSidebar } from "../Context/SidebarContext";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function MyTimetable() {
  const { open } = useSidebar();
  const [data,    setData]    = useState(null);  // { course, semester, section, entries[] }
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      const res = await api.get("student/timetable");
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load timetable");
    } finally {
      setLoading(false);
    }
  };

  // ── BUILD GRID: { timeSlot → { Mon: entry, Tue: entry, ... } } ────────
  const buildGrid = (entries) => {
    const timeSlots = [...new Set(entries.map((e) => e.timeSlot))].sort();
    const grid = {};
    timeSlots.forEach((slot) => {
      grid[slot] = {};
      DAYS.forEach((day) => {
        const match = entries.find(
          (e) => e.timeSlot === slot && e.day === day
        );
        grid[slot][day] = match || null;
      });
    });
    return { timeSlots, grid };
  };

  const renderCell = (entry) => {
    if (!entry) return <span className="text-gray-300 text-xs">—</span>;
    return (
      <div className="space-y-1">
        <div className="font-medium text-gray-800 text-sm">{entry.subject?.subjectName}</div>
        <div className="text-xs text-gray-500">{entry.faculty?.facultyName}</div>
        <div className="text-xs text-blue-600">{entry.room}</div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className={`pt-20 px-6 transition-all ${open ? "ml-64" : "ml-20"}`}>
        <p className="text-gray-400">Loading timetable...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`pt-20 px-6 transition-all ${open ? "ml-64" : "ml-20"}`}>
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  const entries   = data?.entries || [];
  const { timeSlots, grid } = buildGrid(entries);

  return (
    <div className="bg-gray-50 min-h-screen overflow-x-hidden">

      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">My Timetable</h1>
            {data && (
              <p className="text-xs text-gray-500">
                {data.course} — Semester {data.semester} — Section {data.section}
              </p>
            )}
          </div>
        </div>
      </header>

      <main className={`pt-24 px-6 pb-12 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="bg-white rounded-xl border shadow-sm p-6">

          {entries.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-lg font-medium">No timetable assigned yet</p>
              <p className="text-sm mt-1">Contact your administrator</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse min-w-[700px]">
                  <thead>
                    <tr className="text-gray-500 border-b bg-gray-50">
                      <th className="px-4 py-3 text-left font-medium text-xs uppercase">Time Slot</th>
                      {DAYS.map((d) => (
                        <th key={d} className="px-4 py-3 text-left font-medium text-xs uppercase">{d}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {timeSlots.map((slot, i) => (
                      <tr key={slot} className={`border-b hover:bg-gray-50 ${i % 2 === 0 ? "" : "bg-gray-50/50"}`}>
                        <td className="px-4 py-3 font-medium text-gray-700 whitespace-nowrap text-xs">
                          {slot}
                        </td>
                        {DAYS.map((day) => (
                          <td key={day} className="px-4 py-3 min-w-[130px]">
                            {renderCell(grid[slot][day])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* FOOTER */}
              <div className="flex justify-between text-xs text-gray-400 pt-4 mt-4 border-t">
                <span>
                  {data?.course} • Semester {data?.semester} • Section {data?.section}
                </span>
                <span>{entries.length} sessions scheduled</span>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}