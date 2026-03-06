import { useState } from "react";
import {
  MdAdd,
  MdFilterList,
  MdUploadFile,
  MdVisibility,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";

/* ================= FACULTY ASSIGNMENTS ================= */

export default function Assignments() {
  const { open } = useSidebar();

  const [subject, setSubject] = useState("");
  const [classSec, setClassSec] = useState("");

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [due, setDue] = useState("");
  const [file, setFile] = useState(null);

  const [list, setList] = useState([
    {
      title: "Fossil Identification",
      subject: "BIO301",
      class: "Class 3 - A",
      due: "2023-11-01",
    },
    {
      title: "Evolutionary Theory Essay",
      subject: "BIO101",
      class: "Class 4 - B",
      due: "2023-11-15",
    },
    {
      title: "Rock Strata Analysis",
      subject: "GEO200",
      class: "Class 3 - A",
      due: "2023-10-30",
    },
    {
      title: "Lab Safety Protocol",
      subject: "BIO301",
      class: "Class 3 - A",
      due: "2023-09-10",
    },
  ]);

  const submit = () => {
    if (!title || !due) return alert("Fill required fields");

    setList([
      {
        title,
        subject: subject || "—",
        class: classSec || "—",
        due,
      },
      ...list,
    ]);

    setTitle("");
    setDesc("");
    setDue("");
    setFile(null);
  };

  const badge = (date) => {
    const d = new Date(date);
    const today = new Date();

    if (d < today) return "bg-red-100 text-red-600";
    if (d > today) return "bg-green-100 text-green-700";
    return "bg-gray-100 text-gray-600";
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b
        transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-6 flex items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Assignments
            </h1>
            <p className="text-sm text-gray-500 hidden sm:block">
              Create and manage assignments subject-wise
            </p>
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 px-6 pb-14 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        {/* ===== CENTERED CONTENT ===== */}
        <div className="max-w-[1400px] mx-auto w-full">
          {/* ===== CONTEXT SELECTION ===== */}
          <div className="bg-white border rounded-2xl p-6 shadow-sm mb-8">
            <div className="flex items-center gap-2 font-semibold text-lg mb-4">
              <MdFilterList className="text-violet-600" />
              Context Selection
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-medium mb-2">
                  Select Subject
                </p>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full border rounded-xl p-3 text-gray-700"
                >
                  <option>Choose a subject</option>
                  <option>BIO301</option>
                  <option>BIO101</option>
                  <option>GEO200</option>
                </select>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">
                  Select Class / Section
                </p>
                <select
                  value={classSec}
                  onChange={(e) => setClassSec(e.target.value)}
                  className="w-full border rounded-xl p-3 text-gray-700"
                >
                  <option>Choose a class</option>
                  <option>Class 3 - A</option>
                  <option>Class 4 - B</option>
                </select>
              </div>
            </div>
          </div>

          {/* ===== MAIN GRID ===== */}
          <div
            className={`grid gap-8 ${
              open ? "xl:grid-cols-2" : "lg:grid-cols-2"
            }`}
          >
            {/* ===== CREATE ASSIGNMENT ===== */}
            <div className="bg-white border rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 font-semibold text-lg mb-4">
                <MdAdd className="text-violet-600" />
                Create Assignment
              </div>

              <p className="text-sm font-medium mb-1">
                Assignment Title{" "}
                <span className="text-red-500">*</span>
              </p>
              <input
                className="w-full border rounded-xl p-3 mb-4"
                placeholder="e.g., Mid-term Research Paper"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <p className="text-sm font-medium mb-1">
                Description
              </p>
              <textarea
                className="w-full border rounded-xl p-3 mb-4"
                rows={4}
                placeholder="Enter instructions..."
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />

              <p className="text-sm font-medium mb-1">
                Due Date{" "}
                <span className="text-red-500">*</span>
              </p>
              <input
                type="date"
                className="w-full border rounded-xl p-3 mb-4"
                value={due}
                onChange={(e) => setDue(e.target.value)}
              />

              <p className="text-sm font-medium mb-2">
                Upload File{" "}
                <span className="text-red-500">*</span>
              </p>
              <label className="border-2 border-dashed rounded-xl p-6 text-center text-gray-500 block cursor-pointer hover:bg-gray-50 transition">
                <MdUploadFile className="mx-auto text-3xl mb-2" />
                {file
                  ? file.name
                  : "Click to upload or drag and drop"}
                <input
                  type="file"
                  hidden
                  onChange={(e) =>
                    setFile(e.target.files[0])
                  }
                />
                <p className="text-xs mt-1">
                  PDF (MAX. 10MB)
                </p>
              </label>

              <button
                onClick={submit}
                className="w-full mt-6 bg-violet-600 text-white py-3 rounded-xl font-medium hover:bg-violet-700 transition"
              >
                Upload Assignment
              </button>
            </div>

            {/* ===== RECENT ASSIGNMENTS ===== */}
            <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
              <div className="flex justify-between items-center p-6 border-b">
                <div className="font-semibold text-lg">
                  Recent Assignments
                </div>
                <span className="text-sm bg-gray-100 px-3 py-1 rounded-lg">
                  View Only
                </span>
              </div>

              <div className="grid grid-cols-5 text-xs font-semibold text-gray-500 px-6 py-4 border-b uppercase">
                <div>Title</div>
                <div>Subject</div>
                <div>Class</div>
                <div>Due</div>
                <div>Action</div>
              </div>

              {list.map((a, i) => (
                <div
                  key={i}
                  className="grid grid-cols-5 items-center px-6 py-4 border-b last:border-none hover:bg-gray-50 transition"
                >
                  <div className="font-medium truncate">
                    {a.title}
                  </div>
                  <div className="text-gray-600">
                    {a.subject}
                  </div>
                  <div className="text-gray-600">
                    {a.class}
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium w-fit ${badge(
                      a.due
                    )}`}
                  >
                    {new Date(
                      a.due
                    ).toLocaleDateString()}
                  </span>

                  <MdVisibility className="text-violet-600 text-xl cursor-pointer" />
                </div>
              ))}

              <p className="text-center text-violet-600 font-medium py-5 cursor-pointer">
                View All Assignments
              </p>
            </div>
          </div>

          {/* ===== FOOTER ===== */}
          <p className="text-center text-gray-400 mt-16 text-sm">
            © 2024 CampusConnect. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}