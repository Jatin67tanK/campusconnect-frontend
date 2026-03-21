import { useEffect, useState } from "react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function StudentResults() {
  const { open } = useSidebar();
  const [data,      setData]      = useState(null);
  const [activeSem, setActiveSem] = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");

  useEffect(() => {
    api.get("student/results")
      .then((r) => {
        const d = r.data.data;
        setData(d);
        // auto-select latest semester
        if (d?.semesters?.length > 0) {
          setActiveSem(Math.max(...d.semesters));
        }
      })
      .catch((err) => setError(err.response?.data?.message || "Failed to load results"))
      .finally(() => setLoading(false));
  }, []);

  const semesters   = data?.semesters  || [];
  const allResults  = data?.results    || {};
  const activeRows  = activeSem !== null ? (allResults[activeSem] || []) : [];

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Results</h1>
          {data && (
            <p className="text-sm text-gray-500 hidden md:block">
              {data.studentName} · {data.course}
            </p>
          )}
        </div>
      </header>

      <main className={`pt-24 px-6 pb-14 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="w-full max-w-[1200px]">

          {loading ? (
            <div className="space-y-4">
              <div className="h-10 bg-white border rounded-xl animate-pulse" />
              <div className="bg-white border rounded-2xl h-64 animate-pulse" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-600 text-sm">{error}</div>
          ) : semesters.length === 0 ? (
            <div className="bg-white border rounded-2xl p-16 text-center text-gray-400">
              <p className="text-lg font-medium">No results found</p>
              <p className="text-sm mt-1">Results will appear once they are entered by admin</p>
            </div>
          ) : (
            <>
              {/* SEMESTER TABS */}
              <div className="flex gap-6 border-b mb-8 text-sm overflow-x-auto">
                {semesters.map((sem) => (
                  <button
                    key={sem}
                    onClick={() => setActiveSem(sem)}
                    className={`pb-3 font-medium transition whitespace-nowrap ${
                      activeSem === sem
                        ? "text-blue-600 border-b-2 border-blue-600"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    Semester {sem}
                  </button>
                ))}
              </div>

              {/* RESULTS TABLE */}
              <div className="bg-white border rounded-2xl overflow-hidden">
                <div className="grid grid-cols-12 px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wide border-b">
                  <div className="col-span-4">Subject Name</div>
                  <div className="col-span-3">Subject Code</div>
                  <div className="col-span-3">Marks / Grade</div>
                  <div className="col-span-2 text-right">Result Status</div>
                </div>

                {activeRows.length === 0 ? (
                  <div className="px-6 py-12 text-center text-gray-400 text-sm">
                    No results for Semester {activeSem}
                  </div>
                ) : (
                  activeRows.map((r, i) => (
                    <div key={i} className="grid grid-cols-12 px-6 py-4 items-center border-b last:border-none">
                      <div className="col-span-4 font-medium text-gray-900">{r.subjectName}</div>
                      <div className="col-span-3 text-gray-600">{r.subjectCode}</div>
                      <div className="col-span-3 font-semibold text-gray-900">{r.marks}</div>
                      <div className="col-span-2 text-right">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          r.status === "Pass"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}>
                          {r.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}