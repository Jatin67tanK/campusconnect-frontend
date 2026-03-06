import React, { useMemo, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

/* ================== DUMMY DATA ================== */

const initialData = [
  {
    id: 1,
    roll: "2024-CS-102",
    name: "Sarah Jenkins",
    type: "Complaint",
    date: "Oct 24, 2023",
    status: "Unread",
    message:
      "The air conditioning unit in Lab 3 has been malfunctioning for a week. It is leaking water onto the desks near the window. Please fix it urgently.",
  },
  {
    id: 2,
    roll: "2024-CS-089",
    name: "Michael Chen",
    type: "Suggestion",
    date: "Oct 23, 2023",
    status: "Read",
    message: "Consider extending library hours during exams.",
  },
  {
    id: 3,
    roll: "2024-EE-045",
    name: "Emily Rodriguez",
    type: "Feedback",
    date: "Oct 22, 2023",
    status: "Read",
    message: "The new portal UI is very clean and easy to use.",
  },
  {
    id: 4,
    roll: "2024-ME-012",
    name: "David Kim",
    type: "Complaint",
    date: "Oct 21, 2023",
    status: "Unread",
    message: "Washroom cleanliness needs improvement.",
  },
  {
    id: 5,
    roll: "2024-CS-156",
    name: "Jessica Lee",
    type: "Feedback",
    date: "Oct 20, 2023",
    status: "Unread",
    message: "Faculty coordination has improved this semester.",
  },
  {
    id: 6,
    roll: "2024-CE-033",
    name: "Robert Taylor",
    type: "Suggestion",
    date: "Oct 19, 2023",
    status: "Read",
    message: "Add more power outlets in classrooms.",
  },
];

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

  const [data, setData] = useState(initialData);
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [openRow, setOpenRow] = useState(null);

  /* ================= FILTERING ================= */

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch =
        item.roll.toLowerCase().includes(query.toLowerCase()) ||
        item.name.toLowerCase().includes(query.toLowerCase());

      if (activeFilter === "All") return matchesSearch;

      if (
        activeFilter === "Feedback" ||
        activeFilter === "Suggestion" ||
        activeFilter === "Complaint"
      ) {
        return matchesSearch && item.type === activeFilter;
      }

      if (activeFilter === "Read" || activeFilter === "Unread") {
        return matchesSearch && item.status === activeFilter;
      }

      return matchesSearch;
    });
  }, [data, query, activeFilter]);

  /* ================= HANDLERS ================= */

  const markAsRead = (id) => {
    setData((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "Read" } : item
      )
    );
    setOpenRow(null);
  };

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
              {filteredData.map((item) => (
                <tr key={item.id} className="border-t relative">
                  <td className="px-6 py-4 font-medium">{item.roll}</td>
                  <td className="px-6 py-4">{item.name}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${typeStyles[item.type]}`}
                    >
                      {item.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">{item.date}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() =>
                        setOpenRow(openRow === item.id ? null : item.id)
                      }
                      className="flex items-center gap-2 px-4 py-2 border rounded-lg text-sm"
                    >
                      Actions <ChevronDown size={14} />
                    </button>

                    {openRow === item.id && (
                      <div className="absolute right-6 top-16 z-20 w-80 bg-white border rounded-xl shadow-lg p-4">
                        <h4 className="text-sm font-semibold mb-2">
                          Complaint Details
                        </h4>
                        <p className="text-sm text-gray-600 mb-4">
                          {item.message}
                        </p>

                        {item.status === "Unread" && (
                          <button
                            onClick={() => markAsRead(item.id)}
                            className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold"
                          >
                            ✓ Mark as Read
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}