import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import { useSidebar } from "../Context/SidebarContext";


const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function TimetableManagement() {
  const navigate = useNavigate();

  const [entries,     setEntries]     = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [deleting,    setDeleting]    = useState(null);
  const { open } = useSidebar();

  const [tempFilters, setTempFilters] = useState({ course: "", sem: "", sec: "", day: "" });
  const [appliedFilters, setAppliedFilters] = useState({ course: "", sem: "", sec: "", day: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const entriesPerPage = 5;

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      const res = await api.get("admin/timetable");
      setEntries(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch timetable", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this timetable entry?")) return;
    try {
      setDeleting(id);
      await api.delete(`admin/timetable/${id}`);
      setEntries((prev) => prev.filter((e) => e.timetableId !== id));
    } catch (err) {
      alert("Failed to delete entry");
    } finally {
      setDeleting(null);
    }
  };

  // ── DYNAMIC DROPDOWNS from API data ───────────────────────────────────
  const courses = [...new Set(
    entries.map((e) => e.classMaster?.course?.courseName).filter(Boolean)
  )];

  const semesters = [...new Set(
    entries
      .filter((e) => !tempFilters.course || e.classMaster?.course?.courseName === tempFilters.course)
      .map((e) => e.classMaster?.semester)
      .filter(Boolean)
  )];

  const sections = [...new Set(
    entries
      .filter((e) =>
        (!tempFilters.course || e.classMaster?.course?.courseName === tempFilters.course) &&
        (!tempFilters.sem    || String(e.classMaster?.semester) === tempFilters.sem)
      )
      .map((e) => e.classMaster?.section)
      .filter(Boolean)
  )];

  // ── FILTER ENGINE ──────────────────────────────────────────────────────
  const filteredEntries = useMemo(() => {
    return entries.filter((e) =>
      (!appliedFilters.course || e.classMaster?.course?.courseName === appliedFilters.course) &&
      (!appliedFilters.sem    || String(e.classMaster?.semester)    === appliedFilters.sem) &&
      (!appliedFilters.sec    || e.classMaster?.section             === appliedFilters.sec) &&
      (!appliedFilters.day    || e.day                              === appliedFilters.day)
    );
  }, [entries, appliedFilters]);

  // ── PAGINATION ─────────────────────────────────────────────────────────
  const totalPages   = Math.ceil(filteredEntries.length / entriesPerPage);
  const indexOfLast  = currentPage * entriesPerPage;
  const indexOfFirst = indexOfLast - entriesPerPage;
  const currentEntries = filteredEntries.slice(indexOfFirst, indexOfLast);

  const handleTempFilterChange = (key, value) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "course" && { sem: "", sec: "" }),
      ...(key === "sem"    && { sec: "" }),
    }));
  };

  const applyFilters = () => { setAppliedFilters(tempFilters); setCurrentPage(1); };
  const resetFilters = () => {
    const empty = { course: "", sem: "", sec: "", day: "" };
    setTempFilters(empty);
    setAppliedFilters(empty);
    setCurrentPage(1);
  };

  return (
    <div className="bg-gray-50 min-h-screen p-6 space-y-6">

    {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 z-40 bg-white border-b
        transition-all duration-300
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-6 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">
              Timetable Management
            </h1>
            <p className="text-sm text-gray-500">
              View and manage student Timetable
            </p>
          </div>

          
        </div>
      </header>

      {/* ── FILTERS ─────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border shadow-sm p-5">
        <h2 className="font-semibold text-gray-700 mb-4">Filter Section</h2>
        <div className="grid grid-cols-5 gap-4">

          <select
            className="input"
            value={tempFilters.course}
            onChange={(e) => handleTempFilterChange("course", e.target.value)}
          >
            <option value="">All Courses</option>
            {courses.map((c) => <option key={c}>{c}</option>)}
          </select>

          <select
            className="input"
            value={tempFilters.sem}
            onChange={(e) => handleTempFilterChange("sem", e.target.value)}
          >
            <option value="">All Semesters</option>
            {semesters.map((s) => <option key={s} value={s}>Sem {s}</option>)}
          </select>

          <select
            className="input"
            value={tempFilters.sec}
            onChange={(e) => handleTempFilterChange("sec", e.target.value)}
          >
            <option value="">All Sections</option>
            {sections.map((s) => <option key={s}>Sec {s}</option>)}
          </select>

          <select
            className="input"
            value={tempFilters.day}
            onChange={(e) => handleTempFilterChange("day", e.target.value)}
          >
            <option value="">All Days</option>
            {days.map((d) => <option key={d}>{d}</option>)}
          </select>

          <div className="flex gap-2">
            <button onClick={applyFilters} className="btn-primary w-full">Apply</button>
            <button onClick={resetFilters} className="btn-secondary w-full">Reset</button>
          </div>

        </div>
      </div>

      {/* ── TABLE ───────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border shadow-sm">

        <div className="flex justify-between items-center p-5 border-b">
          <h2 className="font-semibold text-gray-700">
            Schedule Entries
            {!loading && (
              <span className="ml-2 text-sm font-normal text-gray-400">
                ({filteredEntries.length} entries)
              </span>
            )}
          </h2>
          <button
            onClick={() => navigate("/admin/add-timetable")}
            className="btn-primary"
          >
            + Add Timetable Entry
          </button>
        </div>

        <table className="w-full text-sm">
          <thead className="text-gray-500 border-b bg-gray-50">
            <tr>
              <th className="th">COURSE</th>
              <th className="th">SEM</th>
              <th className="th">SEC</th>
              <th className="th">SUBJECT</th>
              <th className="th">FACULTY</th>
              <th className="th">DAY</th>
              <th className="th">TIME</th>
              <th className="th">ROOM</th>
              <th className="th">ACTION</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="text-center py-10 text-gray-400">
                  Loading...
                </td>
              </tr>
            ) : currentEntries.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-10 text-gray-400">
                  No timetable entries found
                </td>
              </tr>
            ) : (
              currentEntries.map((entry) => (
                <tr key={entry.timetableId} className="border-b hover:bg-gray-50">
                  <td className="td">{entry.classMaster?.course?.courseName}</td>
                  <td className="td">{entry.classMaster?.semester}</td>
                  <td className="td">{entry.classMaster?.section}</td>
                  <td className="td font-medium">{entry.subject?.subjectName}</td>
                  {/* ── BUG FIX: was entry.faculty?.fullName ── */}
                  <td className="td">{entry.faculty?.facultyName}</td>
                  <td className="td">{entry.day}</td>
                  <td className="td">{entry.timeSlot}</td>
                  <td className="td">{entry.room}</td>
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => navigate("/admin/edit-timetable", {
                          state: {
                            entry,                          // full object
                            entryId: entry.timetableId,    // fallback for refresh
                          },
                        })}
                        className="text-blue-500 hover:text-blue-700 text-base"
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(entry.timetableId)}
                        disabled={deleting === entry.timetableId}
                        className="text-red-500 hover:text-red-700 text-base disabled:opacity-40"
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* ── PAGINATION ───────────────────────────────────────────── */}
        {!loading && filteredEntries.length > 0 && (
          <div className="flex justify-between items-center p-4 border-t">
            <span className="text-sm text-gray-500">
              Showing {indexOfFirst + 1} to{" "}
              {Math.min(indexOfLast, filteredEntries.length)} of{" "}
              {filteredEntries.length} entries
            </span>

            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="btn-secondary disabled:opacity-40"
              >
                Previous
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={currentPage === i + 1 ? "btn-primary px-4" : "btn-secondary px-4"}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="btn-secondary disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}