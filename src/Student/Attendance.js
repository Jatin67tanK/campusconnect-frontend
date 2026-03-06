import { useSidebar } from "../Context/SidebarContext";

/* ================= STUDENT ATTENDANCE ================= */

export default function StudentAttendance() {
  const { open } = useSidebar();

  const subjects = [
    {
      name: "Data Structures & Algorithms",
      total: 40,
      attended: 35,
      percent: 87.5,
      status: "Presentable",
    },
    {
      name: "Database Management",
      total: 38,
      attended: 30,
      percent: 78.9,
      status: "Presentable",
    },
    {
      name: "Mathematics IV",
      total: 42,
      attended: 25,
      percent: 59.5,
      status: "Short",
    },
    {
      name: "Operating Systems",
      total: 36,
      attended: 32,
      percent: 88.8,
      status: "Presentable",
    },
    {
      name: "Software Engineering",
      total: 40,
      attended: 38,
      percent: 95.0,
      status: "Presentable",
    },
    {
      name: "Computer Networks",
      total: 45,
      attended: 42,
      percent: 93.3,
      status: "Presentable",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b
        transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-8 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">
            Attendance
          </h1>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                Alex Morgan
              </p>
              <p className="text-xs text-gray-500">
                B.Sc Computer Science • Sem 4
              </p>
            </div>

            <img
              src="https://i.pravatar.cc/40?img=11"
              alt="Student"
              className="w-9 h-9 rounded-full object-cover"
            />
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 px-6 pb-14 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="w-full max-w-[1200px]">
          {/* ================= OVERALL CARD ================= */}
          <div className="bg-white border rounded-2xl p-6 mb-8">
            <p className="text-xs uppercase tracking-wide text-gray-400 font-semibold">
              Overall Attendance
            </p>

            <div className="flex items-center gap-4 mt-3">
              <span className="text-4xl font-bold text-blue-600">
                82%
              </span>

              <span className="px-3 py-1 rounded-full text-sm font-semibold
                bg-green-100 text-green-700">
                Good Standing
              </span>
            </div>

            <p className="text-sm text-gray-500 mt-2">
              Current Semester Aggregate
            </p>
          </div>

          {/* ================= SUBJECT TABLE ================= */}
          <div className="bg-white border rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b">
              <h2 className="font-semibold text-gray-900">
                Subject-Wise Details
              </h2>
            </div>

            {/* TABLE HEADER */}
            <div className="grid grid-cols-12 px-6 py-3 text-xs font-semibold
              text-gray-400 uppercase tracking-wide border-b">
              <div className="col-span-4">Subject Name</div>
              <div className="col-span-2">Total Lectures</div>
              <div className="col-span-2">Attended</div>
              <div className="col-span-3">Percentage</div>
              <div className="col-span-1 text-right">Status</div>
            </div>

            {/* TABLE ROWS */}
            {subjects.map((s) => {
              const isShort = s.percent < 75;

              return (
                <div
                  key={s.name}
                  className="grid grid-cols-12 px-6 py-4 items-center
                  border-b last:border-none"
                >
                  <div className="col-span-4 font-medium text-gray-900">
                    {s.name}
                  </div>

                  <div className="col-span-2 text-gray-700">
                    {s.total}
                  </div>

                  <div className="col-span-2 text-gray-700">
                    {s.attended}
                  </div>

                  <div className="col-span-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-sm font-semibold ${
                          isShort ? "text-red-600" : "text-gray-900"
                        }`}
                      >
                        {s.percent}%
                      </span>

                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isShort ? "bg-red-500" : "bg-blue-600"
                          }`}
                          style={{ width: `${s.percent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="col-span-1 text-right">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold
                        ${
                          isShort
                            ? "bg-red-100 text-red-600"
                            : "bg-blue-100 text-blue-600"
                        }`}
                    >
                      {isShort ? "Short" : "Presentable"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}