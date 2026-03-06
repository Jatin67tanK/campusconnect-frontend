import { Download } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

/* ================= STUDENT ASSIGNMENTS ================= */

export default function StudentAssignments() {
  const { open } = useSidebar();

  const assignments = [
    {
      title: "Advanced Java Project",
      subject: "Java Programming",
      assigned: "Oct 10, 2023",
      due: "Oct 20, 2023",
      faculty: "Prof. Sharma",
      urgent: true,
    },
    {
      title: "Database Normalization Case Study",
      subject: "DBMS",
      assigned: "Oct 05, 2023",
      due: "Oct 15, 2023",
      faculty: "Dr. A. Gupta",
    },
    {
      title: "Software Testing Methodologies",
      subject: "Software Engineering",
      assigned: "Oct 01, 2023",
      due: "Oct 10, 2023",
      faculty: "Prof. R. Singh",
    },
    {
      title: "Network Security Protocols",
      subject: "Computer Networks",
      assigned: "Sep 25, 2023",
      due: "Oct 05, 2023",
      faculty: "Prof. K. Menon",
    },
    {
      title: "Linear Algebra Problem Set",
      subject: "Applied Mathematics",
      assigned: "Sep 15, 2023",
      due: "Sep 25, 2023",
      faculty: "Dr. S. Williams",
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
            Assignments
          </h1>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                John Doe
              </p>
              <p className="text-xs text-gray-500">
                BCA • Sem 6
              </p>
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
          <div className="space-y-6">
            {assignments.map((a, i) => (
              <div
                key={i}
                className="bg-white border rounded-2xl p-6
                flex flex-col md:flex-row md:items-center
                md:justify-between gap-6"
              >
                {/* LEFT INFO */}
                <div>
                  <h2 className="font-semibold text-gray-900 text-lg">
                    {a.title}
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    Subject: {a.subject}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-4 text-sm">
                    <Info label="Assigned" value={a.assigned} />
                    <Info
                      label="Due Date"
                      value={a.due}
                      danger={a.urgent}
                    />
                    <Info label="Faculty" value={a.faculty} />
                  </div>
                </div>

                {/* DOWNLOAD BUTTON */}
                <button
                  className="flex items-center gap-2 bg-blue-600 text-white
                  px-5 py-3 rounded-xl font-medium shadow
                  hover:bg-blue-700 transition whitespace-nowrap"
                >
                  <Download size={16} />
                  Download Assignment
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ================= SMALL COMPONENT ================= */

function Info({ label, value, danger }) {
  return (
    <div>
      <p className="text-xs uppercase text-gray-400 mb-1">
        {label}
      </p>
      <p
        className={`font-semibold ${
          danger ? "text-red-600" : "text-gray-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}