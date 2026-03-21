import { useState, useEffect } from "react";
import { useSidebar } from "../Context/SidebarContext";
import * as facultyApi from "../api/facultyApi";

export default function Attendance() {
  const { open } = useSidebar();

  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const data = await facultyApi.getFacultySubjects();
        if (Array.isArray(data)) {
          setSubjects(data);
          if (data.length > 0) {
            setSelectedSubject(data[0]);
            loadStudents(data[0].subjectId);
          }
        }
      } catch (error) {
        console.error("Error fetching subjects:", error);
      }
    };

    fetchSubjects();
  }, []);

  const loadStudents = async (subjectId) => {
    try {
      setLoading(true);
      const response = await facultyApi.getStudentsForSubject(subjectId);
      if (response.status === "SUCCESS" && Array.isArray(response.data)) {
        setStudents(
          response.data.map((s) => ({
            id: s.studentId,
            name: s.studentName,
            enrollmentNumber: s.enrollmentNumber,
            present: false,
          }))
        );
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      alert("Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  const toggleAttendance = (index) => {
    const next = [...students];
    next[index].present = !next[index].present;
    setStudents(next);
  };

const saveAttendance = async () => {
    if (!selectedSubject) return alert("Please select a subject");

    try {
        const attendanceData = {
            subjectId: selectedSubject.subjectId,
            date: new Date().toISOString().split("T")[0], // YYYY-MM-DD
            students: students.map((s) => ({
                studentId: s.id,
                status: s.present ? "PRESENT" : "ABSENT",
            })),
        };

        console.log("Payload being sent:", attendanceData); // Debugging

        const response = await facultyApi.markAttendance(attendanceData);

        if (response.status === "SUCCESS") {
            alert("Attendance saved successfully!");
        }
    } catch (error) {
        // Detailed error logging
        console.error("Save failed:", error.response?.data || error.message);
        alert("Failed to save attendance: " + (error.response?.data?.message || "Server Error"));
    }
};

  const presentCount = students.filter((s) => s.present).length;
  const absentCount = students.length - presentCount;
  const attendanceRate = students.length > 0 
    ? Math.round((presentCount / students.length) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-[#f4f6f8]">
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b z-40
        transition-all duration-300
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-10 flex items-center">
          <h1 className="text-lg font-semibold text-gray-900">Attendance</h1>
        </div>
      </header>

      <main
        className={`pt-24 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="w-full px-10 pb-14 space-y-8">
          <div className="bg-white rounded-2xl border shadow-sm px-14 py-10">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">
                  Faculty Attendance
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Mark attendance for today
                </p>
              </div>

              <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center">
                👤
              </div>
            </div>
          </div>

          {/* SUBJECTS */}
          <div className="flex gap-6 overflow-x-auto pb-3">
            {subjects.map((sub, i) => (
              <div
                key={sub.subjectId}
                onClick={() => {
                  setSelectedSubject(sub);
                  loadStudents(sub.subjectId);
                }}
                className={`min-w-[300px] bg-white rounded-xl border px-7 py-6 cursor-pointer transition
                ${
                  selectedSubject?.subjectId === sub.subjectId
                    ? "border-2 border-blue-500 shadow-sm"
                    : "border-gray-200 hover:shadow-sm"
                }`}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gray-200" />

                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {sub.subjectName}
                    </p>
                    <p className="text-xs text-gray-500">Sem {sub.semester}</p>
                  </div>
                </div>

                <p className="text-xs text-gray-400">Semester Fall 2024</p>
              </div>
            ))}
          </div>

          {/* GRID */}
          <div className="grid grid-cols-1 xl:grid-cols-7 gap-8">
            {/* STUDENTS */}
            <div className="xl:col-span-5 bg-white rounded-2xl border shadow-sm p-10">
              <h3 className="text-xl font-semibold text-gray-900 mb-8">
                Student List
              </h3>

              {loading ? (
                <div className="text-center text-gray-500 py-10">
                  Loading students...
                </div>
              ) : students.length === 0 ? (
                <div className="text-center text-gray-500 py-10">
                  No students found for this subject
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-4 text-xs text-gray-400 uppercase tracking-wide border-b pb-5">
                    <div>Roll No</div>
                    <div>Student Name</div>
                    <div>Attendance</div>
                    <div className="text-right">Actions</div>
                  </div>

                  <div className="divide-y">
                    {students.map((s, i) => (
                      <div
                        key={s.id}
                        className="grid grid-cols-4 items-center py-7"
                      >
                        <div className="text-sm text-gray-700">
                          {s.enrollmentNumber}
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gray-200" />
                          <span className="text-sm font-medium text-gray-800">
                            {s.name}
                          </span>
                        </div>

                        <div>
                          <span
                            className={`text-sm font-medium
                            ${
                              s.present
                                ? "text-green-600"
                                : "text-red-500"
                            }`}
                          >
                            ● {s.present ? "Present" : "Absent"}
                          </span>
                        </div>

                        <div className="flex justify-end">
                          <ToggleSwitch
                            active={s.present}
                            onClick={() => toggleAttendance(i)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* RIGHT PANEL */}
            <div className="xl:col-span-2 space-y-7">
              <CircularProgress value={attendanceRate} />

              <div className="grid grid-cols-2 gap-5">
                <StatCard label="Present" value={presentCount} color="green" />
                <StatCard label="Absent" value={absentCount} color="red" />
              </div>

              <InfoCard
                title="Today's Session"
                content={
                  selectedSubject ? (
                    <>
                      <p>
                        Subject:{" "}
                        <span className="font-medium">
                          {selectedSubject.subjectName}
                        </span>
                      </p>
                      <p>
                        Semester:{" "}
                        <span className="font-medium">
                          {selectedSubject.semester}
                        </span>
                      </p>
                      <p>
                        Date:{" "}
                        <span className="font-medium">
                          {new Date().toLocaleDateString()}
                        </span>
                      </p>
                    </>
                  ) : (
                    <p>No subject selected</p>
                  )
                }
              />

              <button
                onClick={saveAttendance}
                disabled={!selectedSubject || students.length === 0}
                className="w-full bg-green-600 text-white py-4 rounded-xl shadow-sm hover:bg-green-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Attendance
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function CircularProgress({ value }) {
  const radius = 56;
  const stroke = 9;
  const normalizedRadius = radius - stroke / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="bg-white rounded-xl border shadow-sm p-8 flex flex-col items-center">
      <p className="text-xs text-gray-400 uppercase mb-5">Attendance Rate</p>
      <svg height={radius * 2} width={radius * 2}>
        <circle
          stroke="#e5e7eb"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke="#22c55e"
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + " " + circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <p className="text-2xl font-semibold text-gray-900 mt-4">{value}%</p>
    </div>
  );
}

function StatCard({ label, value, color }) {
  const styles =
    color === "green"
      ? "text-green-600 bg-green-50"
      : "text-red-500 bg-red-50";

  return (
    <div className={`rounded-xl p-5 ${styles}`}>
      <p className="text-xs uppercase">{label}</p>
      <p className="text-xl font-semibold">{value}</p>
    </div>
  );
}

function InfoCard({ title, content }) {
  return (
    <div className="bg-white rounded-xl border shadow-sm px-9 py-8">
      <p className="text-xs text-gray-400 uppercase mb-5">{title}</p>
      <div className="space-y-2 text-sm text-gray-700">{content}</div>
    </div>
  );
}

function ToggleSwitch({ active, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`w-14 h-7 rounded-full cursor-pointer transition relative
      ${active ? "bg-green-500" : "bg-red-400"}`}
    >
      <div
        className={`w-6 h-6 bg-white rounded-full absolute top-0.5 transition
        ${active ? "left-7" : "left-0.5"}`}
      />
    </div>
  );
}