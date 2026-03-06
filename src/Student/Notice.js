import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

/* ================= STUDENT NOTICES ================= */

export default function StudentNotices() {
  const { open } = useSidebar();
  const [activeId, setActiveId] = useState(1);

  const notices = [
    {
      id: 1,
      title: "End Semester Examination Schedule - Fall 2023",
      date: "Oct 24, 2023",
      content: (
        <>
          <p>Dear Students,</p>
          <p className="mt-3">
            The end semester examinations for all BCA students (Semesters 1, 3,
            5) will commence from <b>November 15th, 2023</b>. The detailed
            timetable has been uploaded to the university portal under the
            &quot;Timetable&quot; section.
          </p>
          <p className="mt-3">
            Hall tickets will be available for download starting{" "}
            <b>November 1st, 2023</b>. Students are advised to clear all pending
            dues (tuition fees, library fines) before October 30th to avoid any
            delay in the issuance of hall tickets.
          </p>
          <p className="mt-3">
            For any discrepancies in the subject registration, please contact
            the Examination Cell immediately.
          </p>
        </>
      ),
    },
    {
      id: 2,
      title: "Library Due Date Extension",
      date: "Oct 20, 2023",
      content:
        "Due to the upcoming festival holidays, the library book return deadline has been extended by one week for all borrowed items.",
    },
    {
      id: 3,
      title: "Campus Maintenance Alert - Block B",
      date: "Oct 15, 2023",
      content:
        "There will be a scheduled power outage in Block B on Saturday, Oct 18th, from 10:00 AM to 2:00 PM for electrical maintenance.",
    },
    {
      id: 4,
      title: "Guest Lecture on Artificial Intelligence",
      date: "Oct 10, 2023",
      content:
        "Join us for an insightful session on 'The Future of Generative AI' by Dr. Anjali Rao, Senior Data Scientist at TechCorp.",
    },
    {
      id: 5,
      title: "Sports Day Registration Open",
      date: "Oct 05, 2023",
      content:
        "Registrations for the Annual Sports Day 2023 are now open! Events include Cricket, Football, Athletics, and Chess.",
    },
  ];

  const toggle = (id) => {
    setActiveId(activeId === id ? null : id);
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
          <h1 className="text-xl font-bold text-gray-900">
            Notices
          </h1>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                Alex Johnson
              </p>
              <p className="text-xs text-gray-500">
                BCA - Sem 6
              </p>
            </div>
            <img
              src="https://i.pravatar.cc/40?img=13"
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
        <div className="w-full max-w-[1100px]">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Notices
          </h2>

          <div className="space-y-4">
            {notices.map((n) => {
              const isOpen = activeId === n.id;

              return (
                <div
                  key={n.id}
                  className="bg-white border rounded-xl overflow-hidden"
                >
                  {/* HEADER */}
                  <button
                    onClick={() => toggle(n.id)}
                    className="w-full flex items-center justify-between
                    px-6 py-4 text-left"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">
                        {n.title}
                      </p>
                      <p className="text-sm text-blue-600 mt-1">
                        Posted on {n.date}
                      </p>
                    </div>

                    <ChevronDown
                      size={20}
                      className={`text-gray-400 transition-transform
                        ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {/* CONTENT */}
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-gray-600 leading-relaxed">
                      {typeof n.content === "string" ? (
                        <p>{n.content}</p>
                      ) : (
                        n.content
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}