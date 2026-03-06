import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";

/* ================= STUDENT FEEDBACK & COMPLAINTS ================= */

export default function StudentFeedback() {
  const { open } = useSidebar();

  const [type, setType] = useState("");
  const [message, setMessage] = useState("");

  const submitForm = () => {
    if (!type || !message) {
      alert("Please select type and enter message");
      return;
    }

    console.log({
      type,
      message,
    });

    alert("Feedback submitted successfully!");
    setType("");
    setMessage("");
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
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Feedback & Complaints
            </h1>
            <p className="text-sm text-gray-500">
              Submit your concerns or suggestions directly to the administration.
            </p>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                Alex Johnson
              </p>
              <p className="text-xs text-gray-500">
                B.Tech CS • Sem 4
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
        className={`pt-24 px-6 pb-16 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="max-w-4xl">
          <div className="bg-white border rounded-xl shadow-sm p-8">
            {/* FORM TITLE */}
            <h2 className="text-sm font-semibold tracking-wide text-gray-900 uppercase">
              Submit Feedback / Complaint Form
            </h2>

            <p className="text-sm text-gray-500 mt-1 mb-6">
              Please provide detailed information to help us address your query effectively.
            </p>

            {/* TYPE */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type
              </label>

              <div className="relative">
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full border rounded-lg px-4 py-3 pr-10 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">
                    Select Feedback, Suggestion, or Complaint
                  </option>
                  <option>Feedback</option>
                  <option>Suggestion</option>
                  <option>Complaint</option>
                </select>

                <ChevronDown
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />
              </div>
            </div>

            {/* MESSAGE */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message
              </label>

              <textarea
                rows={6}
                placeholder="Write your detailed feedback here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full border rounded-lg px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* SUBMIT */}
            <button
              onClick={submitForm}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              Submit
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}