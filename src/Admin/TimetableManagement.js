import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";

const entriesData = [
  { id: 1, course: "B.Tech CS", sem: "4th", sec: "A", subject: "Data Structures", faculty: "Dr. Sarah Jenkins", day: "Mon", time: "09:00 - 10:30", room: "L-204" },
  { id: 2, course: "B.Tech CS", sem: "4th", sec: "A", subject: "Algorithms", faculty: "Prof. Michael Chen", day: "Mon", time: "10:45 - 12:15", room: "L-204" },
  { id: 3, course: "B.Tech CS", sem: "6th", sec: "B", subject: "AI & ML", faculty: "Dr. Robert Downey", day: "Tue", time: "09:00 - 11:00", room: "Lab-01" },
  { id: 4, course: "B.E. EE", sem: "2nd", sec: "A", subject: "Circuit Theory", faculty: "Prof. Elena Gilbert", day: "Wed", time: "14:00 - 15:30", room: "A-101" },
  { id: 5, course: "B.Tech CS", sem: "8th", sec: "C", subject: "Cloud Computing", faculty: "Dr. Alan Turing", day: "Thu", time: "11:00 - 12:30", room: "L-305" },
  { id: 6, course: "BCA", sem: "2nd", sec: "A", subject: "DBMS", faculty: "Prof. Raj Mehta", day: "Fri", time: "09:30 - 10:30", room: "B-201" },
  { id: 7, course: "BCA", sem: "4th", sec: "B", subject: "Operating Systems", faculty: "Dr. Neha Patel", day: "Sat", time: "10:30 - 12:00", room: "Lab-02" },
  { id: 8, course: "MBA", sem: "1st", sec: "A", subject: "Management Principles", faculty: "Prof. Karan Shah", day: "Mon", time: "13:00 - 14:30", room: "C-101" },
  { id: 9, course: "MBA", sem: "3rd", sec: "A", subject: "Business Analytics", faculty: "Dr. Priya Iyer", day: "Tue", time: "15:00 - 16:30", room: "C-202" },
  { id: 10, course: "B.Com", sem: "5th", sec: "C", subject: "Taxation", faculty: "Prof. Amit Verma", day: "Wed", time: "11:30 - 12:30", room: "D-105" },
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function TimetableManagement() {
  const navigate = useNavigate();

  const [tempFilters, setTempFilters] = useState({
    course: "",
    sem: "",
    sec: "",
    day: "",
  });

  const [appliedFilters, setAppliedFilters] = useState({
    course: "",
    sem: "",
    sec: "",
    day: "",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const entriesPerPage = 5;

  /* ✅ DYNAMIC DROPDOWNS */
  const courses = [...new Set(entriesData.map(e => e.course))];

  const semesters = [
    ...new Set(
      entriesData
        .filter(e => !tempFilters.course || e.course === tempFilters.course)
        .map(e => e.sem)
    ),
  ];

  const sections = [
    ...new Set(
      entriesData
        .filter(e =>
          (!tempFilters.course || e.course === tempFilters.course) &&
          (!tempFilters.sem || e.sem === tempFilters.sem)
        )
        .map(e => e.sec)
    ),
  ];

  /* ✅ FILTER ENGINE */
  const filteredEntries = useMemo(() => {
    return entriesData.filter(entry =>
      (!appliedFilters.course || entry.course === appliedFilters.course) &&
      (!appliedFilters.sem || entry.sem === appliedFilters.sem) &&
      (!appliedFilters.sec || entry.sec === appliedFilters.sec) &&
      (!appliedFilters.day || entry.day === appliedFilters.day)
    );
  }, [appliedFilters]);

  /* ✅ PAGINATION */
  const totalPages = Math.ceil(filteredEntries.length / entriesPerPage);

  const indexOfLast = currentPage * entriesPerPage;
  const indexOfFirst = indexOfLast - entriesPerPage;

  const currentEntries = filteredEntries.slice(indexOfFirst, indexOfLast);

  /* ✅ FILTER HANDLERS */
  const handleTempFilterChange = (key, value) => {
    setTempFilters(prev => ({
      ...prev,
      [key]: value,
      ...(key === "course" && { sem: "", sec: "" }),
      ...(key === "sem" && { sec: "" }),
    }));
  };

  const applyFilters = () => {
    setAppliedFilters(tempFilters);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    const empty = { course: "", sem: "", sec: "", day: "" };
    setTempFilters(empty);
    setAppliedFilters(empty);
    setCurrentPage(1);
  };

  return (
    <div className="bg-gray-50 min-h-screen p-6 space-y-6">

      <div>
        <h1 className="text-2xl font-semibold text-gray-800">
          Timetable Management
        </h1>
        <p className="text-sm text-blue-600">
          Manage and schedule academic sessions across departments.
        </p>
      </div>

      {/* FILTER */}
      <div className="bg-white rounded-xl border shadow-sm p-5">
        <h2 className="font-semibold text-gray-700 mb-4">
          Filter Section
        </h2>

        <div className="grid grid-cols-5 gap-4">

          <select className="input" value={tempFilters.course} onChange={e => handleTempFilterChange("course", e.target.value)}>
            <option value="">Select Course</option>
            {courses.map(course => <option key={course}>{course}</option>)}
          </select>

          <select className="input" value={tempFilters.sem} onChange={e => handleTempFilterChange("sem", e.target.value)}>
            <option value="">Select Semester</option>
            {semesters.map(sem => <option key={sem}>{sem}</option>)}
          </select>

          <select className="input" value={tempFilters.sec} onChange={e => handleTempFilterChange("sec", e.target.value)}>
            <option value="">Select Section</option>
            {sections.map(sec => <option key={sec}>{sec}</option>)}
          </select>

          <select className="input" value={tempFilters.day} onChange={e => handleTempFilterChange("day", e.target.value)}>
            <option value="">Select Day</option>
            {days.map(day => <option key={day}>{day}</option>)}
          </select>

          <div className="flex gap-2">
            <button onClick={applyFilters} className="btn-primary w-full">
              Apply Filter
            </button>
            <button onClick={resetFilters} className="btn-secondary w-full">
              Reset
            </button>
          </div>

        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl border shadow-sm">

        <div className="flex justify-between items-center p-5 border-b">
          <h2 className="font-semibold text-gray-700">
            Schedule Entries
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
            {currentEntries.map(entry => (
              <tr key={entry.id} className="border-b hover:bg-gray-50">
                <td className="td">{entry.course}</td>
                <td className="td">{entry.sem}</td>
                <td className="td">{entry.sec}</td>
                <td className="td font-medium">{entry.subject}</td>
                <td className="td">{entry.faculty}</td>
                <td className="td">{entry.day}</td>
                <td className="td">{entry.time}</td>
                <td className="td">{entry.room}</td>
                <td className="td text-blue-600">
                     <button
            onClick={() => navigate("/admin/edit-timetable")}
            
          >
          ✏️
          </button> 🗑️ 
             </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* PAGINATION */}
        <div className="flex justify-between items-center p-4">

          <span className="text-sm text-gray-500">
            Showing {filteredEntries.length === 0 ? 0 : indexOfFirst + 1} to{" "}
            {Math.min(indexOfLast, filteredEntries.length)} of{" "}
            {filteredEntries.length} entries
          </span>

          <div className="flex gap-2">
            <button onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} className="btn-secondary">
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

            <button onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} className="btn-secondary">
              Next
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}