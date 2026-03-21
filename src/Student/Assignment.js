import { useEffect, useState } from "react";
import { Download, FileText } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function StudentAssignments() {
  const { open } = useSidebar();
  const [assignments, setAssignments] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");

  useEffect(() => {
    api.get("student/assignments")
      .then((r) => setAssignments(r.data.data || []))
      .catch((err) => setError(err.response?.data?.message || "Failed to load assignments"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Assignments</h1>
            {!loading && (
              <p className="text-sm text-gray-500">{assignments.length} assignment{assignments.length !== 1 ? "s" : ""} available</p>
            )}
          </div>
        </div>
      </header>

      <main className={`pt-24 px-6 pb-14 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="w-full max-w-[1200px]">

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white border rounded-2xl p-6 h-36 animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-600 text-sm">{error}</div>
          ) : assignments.length === 0 ? (
            <div className="bg-white border rounded-2xl p-16 text-center text-gray-400">
              <FileText size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-lg font-medium">No assignments yet</p>
              <p className="text-sm mt-1">Your faculty hasn't uploaded any assignments yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {assignments.map((a) => (
                <div
                  key={a.assignmentId}
                  className="bg-white border rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                >
                  <div className="flex gap-4 items-start">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <FileText size={20} className="text-blue-600" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-gray-900 text-lg">{a.title}</h2>
                      <p className="text-sm text-gray-500 mt-0.5">Subject: {a.subjectName}</p>
                      <p className="text-xs text-gray-400 mt-1">Faculty: {a.facultyName}</p>
                    </div>
                  </div>

                  {a.filePath ? (
                    <a
                      href={a.filePath}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-medium shadow hover:bg-blue-700 transition whitespace-nowrap"
                    >
                      <Download size={16} /> Download Assignment
                    </a>
                  ) : (
                    <span className="text-xs text-gray-400 border px-4 py-2 rounded-xl">No file attached</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}