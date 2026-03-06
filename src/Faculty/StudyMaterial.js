// import { useState } from "react";
// import {
//   MdCode,
//   MdDataObject,
//   MdStorage,
//   MdCloudUpload,
//   MdDownload,
// } from "react-icons/md";
// import { useSidebar } from "../Context/SidebarContext";

// /* ================= FACULTY STUDY MATERIAL ================= */

// export default function StudyMaterial() {
//   const { open } = useSidebar();

//   const subjects = [
//     {
//       id: 1,
//       code: "CS-101",
//       title: "Intro to Programming",
//       class: "CLASS A",
//       sem: "SEM 1",
//       icon: <MdCode size={22} />,
//     },
//     {
//       id: 2,
//       code: "CS-201",
//       title: "Data Structures",
//       class: "CLASS B",
//       sem: "SEM 3",
//       icon: <MdDataObject size={22} />,
//     },
//     {
//       id: 3,
//       code: "CS-305",
//       title: "Database Management",
//       class: "CLASS A",
//       sem: "SEM 5",
//       icon: <MdStorage size={22} />,
//     },
//   ];

//   const [selectedSubject, setSelectedSubject] = useState(subjects[0]);

//   const [title, setTitle] = useState("");
//   const [desc, setDesc] = useState("");
//   const [file, setFile] = useState(null);

//   const materials = [
//     {
//       title: "Week 3: Loops & Conditions",
//       file: "lecture_notes_w3.pdf",
//       subject: "CS-101",
//       date: "Oct 24, 2023",
//     },
//     {
//       title: "Assignment 1 Guidelines",
//       file: "assign_1_guidelines.pdf",
//       subject: "CS-101",
//       date: "Oct 20, 2023",
//     },
//     {
//       title: "Syllabus & Course Plan",
//       file: "syllabus_cs101.pdf",
//       subject: "CS-101",
//       date: "Sep 05, 2023",
//     },
//     {
//       title: "Binary Trees Visualization",
//       file: "trees_visuals.pdf",
//       subject: "CS-201",
//       date: "Aug 28, 2023",
//     },
//   ];

//   const filtered = materials.filter(
//     (m) => m.subject === selectedSubject.code
//   );

//   const handleUpload = () => {
//     if (!title || !file) {
//       alert("Please enter title and attach file");
//       return;
//     }
//     alert("Material uploaded (demo)");
//     setTitle("");
//     setDesc("");
//     setFile(null);
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 overflow-x-hidden">
//       {/* ================= HEADER ================= */}
//       <header
//         className={`fixed top-0 right-0 h-16 bg-white border-b
//         transition-all duration-300 z-30
//         ${open ? "left-64" : "left-20"}`}
//       >
//         <div className="h-full px-6 flex items-center">
//           <div>
//             <h1 className="text-xl font-bold text-gray-900">
//               Study Material
//             </h1>
//             <p className="text-sm text-gray-500 hidden sm:block">
//               Upload and manage learning resources
//             </p>
//           </div>
//         </div>
//       </header>

//       {/* ================= MAIN ================= */}
//       <main
//         className={`pt-24 px-6 pb-14 transition-all duration-300
//         ${open ? "ml-64" : "ml-20"}`}
//       >
//         {/* ===== CENTERED CONTENT (NO EMPTY RIGHT SPACE) ===== */}
//         <div className="max-w-[1400px] mx-auto w-full">
//           {/* ================= SUBJECT SELECT ================= */}
//           <h2 className="font-semibold text-lg mb-4">
//             Select Subject
//           </h2>

//           <div
//             className={`
//               grid gap-6 mb-10
//               sm:grid-cols-2
//               ${
//                 open
//                   ? "lg:grid-cols-3"
//                   : "md:grid-cols-3"
//               }
//             `}
//           >
//             {subjects.map((s) => (
//               <div
//                 key={s.id}
//                 onClick={() => setSelectedSubject(s)}
//                 className={`relative cursor-pointer bg-white border rounded-2xl p-6 transition
//                 ${
//                   selectedSubject.id === s.id
//                     ? "border-blue-500 shadow"
//                     : "border-gray-200 hover:shadow-sm"
//                 }`}
//               >
//                 {selectedSubject.id === s.id && (
//                   <div className="absolute top-3 right-3 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">
//                     ✓
//                   </div>
//                 )}

//                 <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
//                   {s.icon}
//                 </div>

//                 <h3 className="font-bold text-lg">
//                   {s.code}
//                 </h3>
//                 <p className="text-gray-500 text-sm mb-3">
//                   {s.title}
//                 </p>

//                 <div className="flex gap-2 text-xs">
//                   <span className="bg-gray-100 px-3 py-1 rounded">
//                     {s.class}
//                   </span>
//                   <span className="bg-gray-100 px-3 py-1 rounded">
//                     {s.sem}
//                   </span>
//                 </div>
//               </div>
//             ))}
//           </div>

//           {/* ================= CONTENT GRID ================= */}
//           <div
//             className={`
//               grid gap-6
//               ${open ? "xl:grid-cols-2" : "lg:grid-cols-2"}
//             `}
//           >
//             {/* ===== LEFT: UPLOAD FORM ===== */}
//             <div className="bg-white border rounded-2xl p-6 shadow-sm">
//               <h3 className="font-semibold text-lg">
//                 Upload New Material
//               </h3>
//               <p className="text-sm text-gray-500 mb-5">
//                 For {selectedSubject.code}:{" "}
//                 {selectedSubject.title}
//               </p>

//               <div className="space-y-4">
//                 <div>
//                   <label className="text-sm font-medium">
//                     Material Title *
//                   </label>
//                   <input
//                     className="w-full border rounded-xl p-3 mt-1"
//                     placeholder="e.g. Lecture 4 Slides"
//                     value={title}
//                     onChange={(e) => setTitle(e.target.value)}
//                   />
//                 </div>

//                 <div>
//                   <label className="text-sm font-medium">
//                     Description
//                   </label>
//                   <textarea
//                     className="w-full border rounded-xl p-3 mt-1"
//                     placeholder="Optional brief description..."
//                     rows={4}
//                     value={desc}
//                     onChange={(e) => setDesc(e.target.value)}
//                   />
//                 </div>

//                 <div>
//                   <label className="text-sm font-medium">
//                     Attach PDF *
//                   </label>

//                   <label className="mt-2 flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-6 cursor-pointer text-gray-500 hover:bg-gray-50 transition">
//                     <MdCloudUpload size={30} />
//                     <p className="text-sm mt-2">
//                       {file ? file.name : "Click to upload"}
//                     </p>
//                     <input
//                       type="file"
//                       hidden
//                       onChange={(e) =>
//                         setFile(e.target.files[0])
//                       }
//                     />
//                   </label>
//                 </div>

//                 <button
//                   onClick={handleUpload}
//                   className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition"
//                 >
//                   Upload Material
//                 </button>
//               </div>
//             </div>

//             {/* ===== RIGHT: MATERIAL LIST ===== */}
//             <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
//               <div className="p-6 border-b flex justify-between">
//                 <h3 className="font-semibold text-lg">
//                   Uploaded Materials
//                 </h3>
//                 <span className="text-sm text-gray-500">
//                   Total: {filtered.length}
//                 </span>
//               </div>

//               <div>
//                 {filtered.map((m, i) => (
//                   <div
//                     key={i}
//                     className="flex justify-between items-center px-6 py-4 border-b last:border-none hover:bg-gray-50 transition"
//                   >
//                     <div>
//                       <p className="font-semibold">
//                         {m.title}
//                       </p>
//                       <p className="text-sm text-gray-500">
//                         {m.file}
//                       </p>
//                     </div>

//                     <div className="text-sm text-gray-500">
//                       {m.date}
//                     </div>

//                     <MdDownload className="text-blue-600 cursor-pointer" />
//                   </div>
//                 ))}
//               </div>

//               <div className="text-center py-4 text-blue-600 text-sm font-medium cursor-pointer">
//                 View All History →
//               </div>
//             </div>
//           </div>

//           {/* ================= FOOTER ================= */}
//           <p className="text-center text-gray-400 mt-16 text-sm">
//             © 2024 CampusConnect. All rights reserved.
//           </p>
//         </div>
//       </main>
//     </div>
//   );
// }
import { useState } from "react";
import {
  MdCode,
  MdDataObject,
  MdStorage,
  MdCloudUpload,
  MdDownload,
  MdMenuBook,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";

export default function StudyMaterial() {
  const { open } = useSidebar();

  const subjects = [
    {
      id: 1,
      code: "CS-101",
      title: "Intro to Programming",
      class: "CLASS A",
      sem: "SEM 1",
      icon: <MdCode size={22} />,
    },
    {
      id: 2,
      code: "CS-201",
      title: "Data Structures",
      class: "CLASS B",
      sem: "SEM 3",
      icon: <MdDataObject size={22} />,
    },
    {
      id: 3,
      code: "CS-305",
      title: "Database Management",
      class: "CLASS A",
      sem: "SEM 5",
      icon: <MdStorage size={22} />,
    },
  ];

  const [selectedSubject, setSelectedSubject] = useState(subjects[0]);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState(null);

  const materials = [
    {
      title: "Week 3: Loops & Conditions",
      file: "lecture_notes_w3.pdf",
      subject: "CS-101",
    },
    {
      title: "Assignment 1 Guidelines",
      file: "assign_1_guidelines.pdf",
      subject: "CS-101",
    },
    {
      title: "Syllabus & Course Plan",
      file: "syllabus_cs101.pdf",
      subject: "CS-101",
    },
  ];

  const filtered = materials.filter(
    (m) => m.subject === selectedSubject.code
  );

  const handleUpload = () => {
    if (!title || !file) {
      alert("Please enter title and attach file");
      return;
    }
    alert("Material uploaded (demo)");
    setTitle("");
    setDesc("");
    setFile(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* ================= HEADER ================= */}
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b
        transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-10 flex items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Study Material
            </h1>
            <p className="text-sm text-gray-500 hidden sm:block">
              Upload and manage learning resources
            </p>
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <main
        className={`pt-24 px-10 pb-16 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="w-full space-y-10">

          {/* ================= DASHBOARD TOP ROW ================= */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

            {/* ===== SUBJECT SELECTOR ===== */}
            <div className="xl:col-span-2">
              <h2 className="font-semibold text-lg mb-6">
                Select Subject
              </h2>

              <div className="flex gap-7">
                {subjects.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => setSelectedSubject(s)}
                    className={`flex-1 min-w-[260px] relative cursor-pointer bg-white border rounded-2xl p-8 transition
                    ${
                      selectedSubject.id === s.id
                        ? "border-blue-500 shadow"
                        : "border-gray-200 hover:shadow-sm"
                    }`}
                  >
                    {selectedSubject.id === s.id && (
                      <div className="absolute top-4 right-4 w-7 h-7 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">
                        ✓
                      </div>
                    )}

                    <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-6">
                      {s.icon}
                    </div>

                    <h3 className="font-bold text-lg">
                      {s.code}
                    </h3>

                    <p className="text-gray-500 text-sm mb-4">
                      {s.title}
                    </p>

                    <div className="flex gap-2 text-xs">
                      <span className="bg-gray-100 px-3 py-1 rounded">
                        {s.class}
                      </span>
                      <span className="bg-gray-100 px-3 py-1 rounded">
                        {s.sem}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ===== RIGHT ANALYTICS PANEL 🔥 ===== */}
            <div className="bg-white rounded-2xl border shadow-sm p-8">

              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <MdMenuBook size={22} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Active Subject
                  </p>
                  <p className="font-semibold text-gray-900">
                    {selectedSubject.code}
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm">

                <StatRow label="Materials" value={filtered.length} />
                <StatRow label="Semester" value={selectedSubject.sem} />
                <StatRow label="Class" value={selectedSubject.class} />

              </div>

              <div className="mt-7 pt-5 border-t">
                <p className="text-xs text-gray-400">
                  Subject Title
                </p>
                <p className="text-sm font-medium text-gray-800">
                  {selectedSubject.title}
                </p>
              </div>

            </div>
          </div>

          {/* ================= CONTENT GRID ================= */}
          <div className="grid gap-9 grid-cols-1 xl:grid-cols-2">

            {/* ===== UPLOAD FORM ===== */}
            <div className="bg-white border rounded-2xl p-10 shadow-sm">
              <h3 className="font-semibold text-lg">
                Upload New Material
              </h3>

              <p className="text-sm text-gray-500 mb-8">
                For {selectedSubject.code}: {selectedSubject.title}
              </p>

              <div className="space-y-5">
                <input
                  className="w-full border rounded-xl p-3.5"
                  placeholder="Material Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />

                <textarea
                  className="w-full border rounded-xl p-3.5"
                  placeholder="Description"
                  rows={4}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                />

                <label className="flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-10 cursor-pointer text-gray-500 hover:bg-gray-50 transition">
                  <MdCloudUpload size={34} />
                  <p className="text-sm mt-3">
                    {file ? file.name : "Attach PDF"}
                  </p>
                  <input
                    type="file"
                    hidden
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                </label>

                <button
                  onClick={handleUpload}
                  className="w-full bg-blue-600 text-white py-4 rounded-xl font-medium hover:bg-blue-700 transition"
                >
                  Upload Material
                </button>
              </div>
            </div>

            {/* ===== MATERIAL LIST ===== */}
            <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-7 border-b flex justify-between">
                <h3 className="font-semibold text-lg">
                  Uploaded Materials
                </h3>
                <span className="text-sm text-gray-500">
                  Total: {filtered.length}
                </span>
              </div>

              {filtered.map((m, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center px-7 py-6 border-b hover:bg-gray-50 transition"
                >
                  <div>
                    <p className="font-semibold">{m.title}</p>
                    <p className="text-sm text-gray-500">{m.file}</p>
                  </div>

                  <MdDownload className="text-blue-600 cursor-pointer text-xl" />
                </div>
              ))}
            </div>

          </div>

          {/* ================= FOOTER ================= */}
          <p className="text-center text-gray-400 mt-20 text-sm">
            © 2024 CampusConnect. All rights reserved.
          </p>

        </div>
      </main>
    </div>
  );
}

/* ================= SMALL COMPONENT ================= */

function StatRow({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold text-gray-900">{value}</span>
    </div>
  );
}