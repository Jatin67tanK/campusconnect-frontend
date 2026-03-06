import { useState } from "react";
import { useSidebar } from "../Context/SidebarContext";

/* ================= STUDENT RESULTS ================= */

export default function StudentResults() {
  const { open } = useSidebar();
  const [activeSem, setActiveSem] = useState(6);

  const semesters = [1, 2, 3, 4, 5, 6];

  const resultsData = {
    6: [
      { name: "Web Programming", code: "BCA-601", marks: "85 / A", status: "Pass" },
      { name: "Database Management", code: "BCA-602", marks: "78 / B+", status: "Pass" },
      { name: "Software Engineering", code: "BCA-603", marks: "92 / O", status: "Pass" },
      { name: "Practical Lab", code: "BCA-604", marks: "88 / A", status: "Pass" },
      { name: "Advanced Networking", code: "BCA-605", marks: "74 / B", status: "Pass" },
      { name: "Project Major", code: "BCA-606", marks: "90 / O", status: "Pass" },
    ],
    5: [
      { name: "Operating Systems", code: "BCA-501", marks: "81 / A", status: "Pass" },
      { name: "Java Programming", code: "BCA-502", marks: "76 / B+", status: "Pass" },
      { name: "Web Technologies", code: "BCA-503", marks: "89 / A+", status: "Pass" },
    ],
    4: [
      { name: "Discrete Mathematics", code: "BCA-401", marks: "73 / B", status: "Pass" },
      { name: "Python Programming", code: "BCA-402", marks: "85 / A", status: "Pass" },
    ],
    3: [
      { name: "Data Structures", code: "BCA-301", marks: "78 / B+", status: "Pass" },
    ],
    2: [
      { name: "C Programming", code: "BCA-201", marks: "80 / A", status: "Pass" },
    ],
    1: [
      { name: "Computer Fundamentals", code: "BCA-101", marks: "82 / A", status: "Pass" },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b
        transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-8 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Results</h1>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">John Doe</p>
              <p className="text-xs text-gray-500">BCA • Sem 6</p>
            </div>

            <div className="w-9 h-9 rounded-full bg-orange-100
              flex items-center justify-center text-sm font-semibold text-orange-700">
              JD
            </div>
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 px-6 pb-14 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="w-full max-w-[1200px]">
          {/* ================= SEMESTER TABS ================= */}
          <div className="flex gap-8 border-b mb-8 text-sm">
            {semesters.map((sem) => (
              <button
                key={sem}
                onClick={() => setActiveSem(sem)}
                className={`pb-3 font-medium transition ${
                  activeSem === sem
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                Semester {sem}
              </button>
            ))}
          </div>

          {/* ================= RESULTS TABLE ================= */}
          <div className="bg-white border rounded-2xl overflow-hidden">
            {/* TABLE HEADER */}
            <div className="grid grid-cols-12 px-6 py-4 text-xs font-semibold
              text-gray-400 uppercase tracking-wide border-b">
              <div className="col-span-4">Subject Name</div>
              <div className="col-span-3">Subject Code</div>
              <div className="col-span-3">Marks / Grade</div>
              <div className="col-span-2 text-right">Result Status</div>
            </div>

            {/* TABLE ROWS */}
            {resultsData[activeSem].map((r, i) => (
              <div
                key={i}
                className="grid grid-cols-12 px-6 py-4 items-center
                border-b last:border-none"
              >
                <div className="col-span-4 font-medium text-gray-900">
                  {r.name}
                </div>

                <div className="col-span-3 text-gray-600">
                  {r.code}
                </div>

                <div className="col-span-3 font-semibold text-gray-900">
                  {r.marks}
                </div>

                <div className="col-span-2 text-right">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold
                    bg-green-100 text-green-700">
                    {r.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}