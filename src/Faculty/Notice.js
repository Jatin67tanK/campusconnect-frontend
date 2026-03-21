import { useState, useEffect } from "react";
import { useSidebar } from "../Context/SidebarContext";
import { getAllNotices } from "../api/facultyApi";

export default function Notices() {
  const { open } = useSidebar();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const response = await getAllNotices();
        if (response.status === "SUCCESS" && Array.isArray(response.data)) {
          setNotices(response.data);
        }
      } catch (error) {
        console.error("Error fetching notices:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="text-gray-500">Loading notices...</div>
      </div>
    );
  }

return (
  <div className="min-h-screen bg-[#f8fafc]">
    {/* ===== HEADER ===== */}
    <header
      className={`fixed top-0 right-0 h-16 bg-white border-b z-30 transition-all duration-300 
      ${open ? "lg:left-64 left-0" : "lg:left-20 left-0"}`}
    >
      <div className="h-full px-4 md:px-10 flex items-center justify-between">
        <div>
          <h1 className="text-lg md:text-xl font-bold text-gray-900">Notices</h1>
          <p className="hidden md:block text-xs text-gray-500">
            Official announcements from administration
          </p>
        </div>
      </div>
    </header>

    {/* ===== MAIN CONTENT ===== */}
    <main
      className={`pt-24 min-h-screen transition-all duration-300 
      ${open ? "lg:ml-64 ml-0" : "lg:ml-20 ml-0"}`}
    >
      <div className="w-full px-4 md:px-10 pb-16 space-y-6 max-w-5xl mx-auto">
        {notices.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-6 py-16 text-center">
            <p className="text-gray-500">No notices available</p>
          </div>
        ) : (
          notices.map((n) => (
            <div
              key={n.noticeId}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:px-12 md:py-9 transition hover:shadow-md"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-5">
                <h2 className="text-lg font-bold text-gray-900 leading-tight">
                  {n.noticeTitle}
                </h2>
                <div className="shrink-0 text-xs bg-gray-100 px-3 py-1.5 rounded-full text-gray-600 border">
                  {formatDate(n.createdAt)}
                </div>
              </div>

              <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                {n.noticeContent}
              </p>

              {/* ATTACHMENT SECTION */}
             {n.attachmentUrl && (
  <div className="mt-4">
    <a
      href={
        n.attachmentUrl.startsWith("http") 
          ? n.attachmentUrl                          // Use external link directly
          : `http://localhost:8080/files/${n.attachmentUrl}` // Use backend for local files
      }
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-semibold hover:bg-blue-100 transition-colors"
    >
      <span>{n.attachmentUrl.endsWith(".pdf") ? "📕" : "🖼️"}</span>
      <span>{n.attachmentName || "View Attachment"}</span>
    </a>
  </div>
)}

              {/* FOOTER */}
              <div className="flex items-center gap-3 mt-8 pt-6 border-t border-gray-50">
                <div className="w-9 h-9 rounded-full bg-violet-100 flex items-center justify-center text-xs font-bold text-violet-600">
                  {n.postedByName ? n.postedByName.substring(0, 2).toUpperCase() : "AD"}
                </div>
                <p className="text-sm text-gray-500">
                  Posted by: <span className="font-semibold text-gray-700">{n.postedByName || "Admin"}</span>
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  </div>
);
}