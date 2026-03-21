import { useEffect, useState } from "react";
import { Download, BookOpen } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";

export default function StudentStudyMaterial() {
  const { open } = useSidebar();
  const [materials, setMaterials] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");

  useEffect(() => {
    api.get("student/materials")
      .then((r) => setMaterials(r.data.data || []))
      .catch((err) => setError(err.response?.data?.message || "Failed to load materials"))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* HEADER */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b transition-all duration-300 z-30 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Study Material</h1>
            <p className="text-sm text-gray-500">Access and download your course materials and notes</p>
          </div>
        </div>
      </header>

      <main className={`pt-24 px-6 pb-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="space-y-4 max-w-5xl">

          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="bg-white border rounded-xl p-5 h-24 animate-pulse" />
            ))
          ) : error ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-600 text-sm">{error}</div>
          ) : materials.length === 0 ? (
            <div className="bg-white border rounded-xl p-16 text-center text-gray-400">
              <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-lg font-medium">No study materials yet</p>
              <p className="text-sm mt-1">Your faculty hasn't uploaded any materials yet</p>
            </div>
          ) : (
            <>
              {materials.map((m) => (
                <div
                  key={m.materialId}
                  className="bg-white border rounded-xl p-5 flex justify-between items-center shadow-sm hover:shadow transition"
                >
                  <div className="flex gap-4 items-start">
                    <div className="w-11 h-11 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                      <span className="text-red-600 text-xs font-bold">PDF</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{m.title}</h3>
                      <p className="text-sm text-gray-500 mt-0.5">{m.subjectName}</p>
                      <div className="flex gap-4 mt-1.5 text-xs text-gray-400">
                        <span>{m.facultyName}</span>
                        <span>{formatDate(m.uploadedAt)}</span>
                      </div>
                    </div>
                  </div>

                  {m.filePath ? (
                    <a
                      href={m.filePath}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition whitespace-nowrap"
                    >
                      <Download size={15} /> Download
                    </a>
                  ) : (
                    <span className="text-xs text-gray-400 border px-3 py-1.5 rounded-lg">No file</span>
                  )}
                </div>
              ))}

              <p className="text-center text-gray-400 text-sm pt-8">
                {materials.length} material{materials.length !== 1 ? "s" : ""} available
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}