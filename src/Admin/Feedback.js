import React, { useMemo, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import api from "../api/axiosConfig";
import { useEffect } from "react";
 /* ================== DUMMY DATA ================== */



/* ================== BADGES ================== */

const typeStyles = {
  Complaint: "bg-red-100 text-red-700",
  Suggestion: "bg-green-100 text-green-700",
  Feedback: "bg-blue-100 text-blue-700",
};

const statusStyles = {
  Read: "bg-gray-100 text-gray-600",
  Unread: "bg-amber-100 text-amber-700",
};

/* ================== MAIN COMPONENT ================== */

export default function FeedbackComplaints() {
  const { open } = useSidebar();

  const [data, setData] = useState([]);
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [openRow, setOpenRow] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const res = await api.get("admin/feedbacks");
      setData(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch feedbacks", err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`admin/feedback/${id}/read`);
      setData((prev) =>
        prev.map((item) =>
          item.feedbackId === id ? { ...item, readStatus: "Read" } : item
        )
      );
      setOpenRow(null);
    } catch (err) {
      alert("Failed to mark as read");
    }
  };

  const filteredData = useMemo(() => {
  return data.filter((item) => {
    const matchesSearch =
      String(item.student?.rollNo).includes(query) ||
      `${item.student?.firstName} ${item.student?.lastName}`
        .toLowerCase()
        .includes(query.toLowerCase());

    if (activeFilter === "All") return matchesSearch;
    if (["Feedback", "Suggestion", "Complaint"].includes(activeFilter))
      return matchesSearch && item.type === activeFilter;
    if (["Read", "Unread"].includes(activeFilter))
      return matchesSearch && item.readStatus === activeFilter;

    return matchesSearch;
  });
}, [data, query, activeFilter]);

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 z-40 bg-white border-b
        transition-all duration-300
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-6 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">
              Feedback & Complaints
            </h1>
            <p className="text-sm text-gray-500">
              View and manage student submissions
            </p>
          </div>

          <div className="relative w-80 hidden lg:block">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by roll number or student name"
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-gray-200 text-sm"
            />
          </div>
        </div>
      </header>

      {/* ================= CONTENT ================= */}
      <main
        className={`pt-10 px-6 transition-all duration-300
        ${open ? "ml-2" : "ml-3"}`}
      >
        {/* ✅ SINGLE FILTER GROUP */}
        <div className="flex justify-center mb-6">
          <div className="flex gap-2 flex-wrap">
            {[
              "All",
              "Feedback",
              "Suggestion",
              "Complaint",
              "Read",
              "Unread",
            ].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold
                ${
                  activeFilter === filter
                    ? "bg-white shadow border"
                    : "text-gray-500"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* ================= TABLE ================= */}
        <div className="bg-white rounded-xl border overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-6 py-4 text-left">STUDENT ROLL NO</th>
                <th className="px-6 py-4 text-left">STUDENT NAME</th>
                <th className="px-6 py-4 text-left">SUBMISSION TYPE</th>
                <th className="px-6 py-4 text-left">SUBMITTED DATE</th>
                <th className="px-6 py-4 text-left">READ STATUS</th>
                <th className="px-6 py-4 text-left">ACTIONS</th>
              </tr>
            </thead>
           <tbody>
  {loading ? (
    <tr><td colSpan={6} className="text-center py-10 text-gray-400">Loading...</td></tr>
  ) : filteredData.length === 0 ? (
    <tr><td colSpan={6} className="text-center py-10 text-gray-400">No submissions found</td></tr>
  ) : (
    filteredData.map((item) => (
      <tr key={item.feedbackId} className="border-t relative">
        <td className="px-6 py-4 font-medium">{item.student?.rollNo}</td>
        <td className="px-6 py-4">{item.student?.firstName} {item.student?.lastName}</td>
        <td className="px-6 py-4">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${typeStyles[item.type]}`}>
            {item.type}
          </span>
        </td>
        <td className="px-6 py-4">
          {item.submittedAt ? new Date(item.submittedAt).toLocaleDateString() : "—"}
        </td>
        <td className="px-6 py-4">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[item.readStatus]}`}>
            {item.readStatus}
          </span>
        </td>
        <td className="px-6 py-4">
          <button
            onClick={() => setOpenRow(openRow === item.feedbackId ? null : item.feedbackId)}
            className="flex items-center gap-2 px-4 py-2 border rounded-lg text-sm"
          >
            Actions <ChevronDown size={14} />
          </button>

          {openRow === item.feedbackId && (
            <div className="absolute right-6 top-16 z-20 w-80 bg-white border rounded-xl shadow-lg p-4">
              <h4 className="text-sm font-semibold mb-2">{item.type} Details</h4>
              <p className="text-sm text-gray-600 mb-4">{item.message}</p>
              {item.readStatus === "Unread" && (
                <button
                  onClick={() => markAsRead(item.feedbackId)}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold"
                >
                  ✓ Mark as Read
                </button>
              )}
            </div>
          )}
        </td>
      </tr>
    ))
  )}
</tbody>
          </table>
        </div>
        
      </main>
    </div>
  );
}