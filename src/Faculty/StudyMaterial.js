import { useState, useEffect } from "react";
import {
  MdCode,
  MdDataObject,
  MdStorage,
  MdCloudUpload,
  MdDownload,
  MdArrowBack,
  MdSearch,
  MdFilterList,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";
import * as facultyApi from "../api/facultyApi";

const BASE_URL = "http://localhost:8080";
const RECENT_LIMIT = 5;

/* ─────────────────────────────────────────────
   ALL MATERIALS VIEW
───────────────────────────────────────────── */
function AllMaterialsView({ materials, onBack, activeIconBg, activeBorder }) {
  const [search, setSearch] = useState("");

  const filtered = materials.filter((m) =>
    (m.materialTitle || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`bg-white rounded-2xl border border-gray-200 border-t-4
      ${activeBorder} shadow-sm overflow-hidden flex flex-col`}>

      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center
              justify-center transition active:scale-95"
          >
            <MdArrowBack size={16} className="text-gray-600" />
          </button>
          <div>
            <h3 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
              All Study Materials
            </h3>
            <p className="text-[10px] text-gray-400 mt-0.5">{filtered.length} results</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl
          px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-300 transition">
          <MdSearch className="text-gray-400 shrink-0" size={15} />
          <input
            type="text"
            placeholder="Search materials..."
            className="bg-transparent text-sm text-gray-700 placeholder-gray-300
              focus:outline-none w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table Header */}
      <div className="grid grid-cols-12 px-6 py-3 text-[10px] font-bold text-gray-400
        uppercase tracking-widest border-b border-gray-100 bg-gray-50">
        <div className="col-span-1">#</div>
        <div className="col-span-5">Title</div>
        <div className="col-span-3">Subject</div>
        <div className="col-span-2">Date</div>
        <div className="col-span-1 text-right">Get</div>
      </div>

      {/* Rows */}
      <div className="overflow-y-auto max-h-[520px]">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-6">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100
              flex items-center justify-center mb-4">
              <MdFilterList className="text-indigo-300" size={26} />
            </div>
            <p className="font-bold text-gray-600 text-sm">No materials found</p>
            <p className="text-gray-400 text-xs mt-1">Try a different search term.</p>
          </div>
        ) : (
          filtered.map((m, i) => (
            <div
              key={m.materialId ?? i}
              className={`grid grid-cols-12 items-center px-6 py-4 hover:bg-gray-50
                transition-colors duration-150
                ${i !== filtered.length - 1 ? "border-b border-gray-100" : ""}`}
            >
              {/* # */}
              <div className="col-span-1">
                <span className="w-6 h-6 rounded-lg bg-gray-100 flex items-center
                  justify-center text-[10px] font-bold text-gray-400">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>

              {/* Title + desc */}
              <div className="col-span-5 pr-2">
                <p className="font-semibold text-sm text-gray-900 leading-snug truncate">
                  {m.materialTitle}
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5 truncate">
                  {m.description || "No description"}
                </p>
              </div>

              {/* Subject */}
              <div className="col-span-3 pr-2">
                <p className="text-sm text-gray-700 font-medium truncate">
                  {m.subjectName || "—"}
                </p>
                {m.className && (
                  <p className="text-[10px] text-indigo-500 font-bold uppercase mt-0.5 truncate">
                    {m.className}
                  </p>
                )}
              </div>

              {/* Date */}
              <div className="col-span-2 text-xs text-gray-400">
                {m.uploadedAt
                  ? new Date(m.uploadedAt).toLocaleDateString("en-US", {
                      month: "short", day: "numeric", year: "numeric",
                    })
                  : "—"}
              </div>

              {/* Download */}
              <div className="col-span-1 flex justify-end">
                <a
                  href={m.fileUrl ? `${BASE_URL}${m.fileUrl}` : "#"}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className={`w-8 h-8 rounded-xl flex items-center justify-center
                    hover:opacity-80 active:scale-95 transition-all ${activeIconBg}`}
                >
                  <MdDownload size={15} />
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
export default function StudyMaterial() {
  const { open } = useSidebar();

  const [subjects,        setSubjects]        = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [title,           setTitle]           = useState("");
  const [desc,            setDesc]            = useState("");
  const [file,            setFile]            = useState(null);
  const [materials,       setMaterials]       = useState([]);
  const [loading,         setLoading]         = useState(false);
  const [uploading,       setUploading]       = useState(false);
  const [subjectsLoading, setSubjectsLoading] = useState(true);
  const [showAll,         setShowAll]         = useState(false);

  const palette = [
    { border: "border-t-indigo-500",  iconBg: "bg-indigo-100 text-indigo-600",  badge: "bg-indigo-50 text-indigo-600 border-indigo-200",  check: "bg-indigo-600"  },
    { border: "border-t-violet-500",  iconBg: "bg-violet-100 text-violet-600",  badge: "bg-violet-50 text-violet-600 border-violet-200",  check: "bg-violet-600"  },
    { border: "border-t-emerald-500", iconBg: "bg-emerald-100 text-emerald-600",badge: "bg-emerald-50 text-emerald-600 border-emerald-200",check: "bg-emerald-600" },
    { border: "border-t-amber-400",   iconBg: "bg-amber-100 text-amber-600",    badge: "bg-amber-50 text-amber-600 border-amber-200",     check: "bg-amber-600"   },
  ];

  const iconList = [
    <MdCode size={20} />,
    <MdDataObject size={20} />,
    <MdStorage size={20} />,
  ];

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const data = await facultyApi.getFacultySubjects();
        if (Array.isArray(data)) {
          const formatted = data.map((s, i) => ({
            id:    s.subjectId,
            code:  `SUB-${s.subjectId}`,
            title: s.subjectName,
            class: `Class ${String.fromCharCode(65 + (i % 3))}`,
            sem:   `SEM ${s.semester}`,
            icon:  iconList[i % iconList.length],
            ...palette[i % palette.length],
          }));
          setSubjects(formatted);
          if (formatted.length > 0) {
            setSelectedSubject(formatted[0]);
            loadMaterials(formatted[0].id);
          }
        }
      } catch (error) {
        console.error("Error fetching subjects:", error);
      } finally {
        setSubjectsLoading(false);
      }
    };
    fetchSubjects();
  }, []);

  const loadMaterials = async (subjectId) => {
    try {
      setLoading(true);
      setMaterials([]);
      setShowAll(false); // reset to normal view on subject change
      const response = await facultyApi.getStudyMaterialsBySubject(subjectId);
      if (response.status === "SUCCESS" && Array.isArray(response.data)) {
        setMaterials(response.data);
      }
    } catch (error) {
      console.error("Error fetching materials:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectSelect = (s) => {
    setSelectedSubject(s);
    loadMaterials(s.id);
  };

  const handleUpload = async () => {
    if (!title || !file)  return alert("Please enter title and attach a file");
    if (!selectedSubject) return alert("Please select a subject");
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("materialTitle", title);
      formData.append("description",   desc);
      formData.append("subjectId",     selectedSubject.id);
      formData.append("file",          file);
      const response = await facultyApi.createStudyMaterial(formData);
      if (response.status === "SUCCESS") {
        alert("Material uploaded successfully!");
        setTitle(""); setDesc(""); setFile(null);
        loadMaterials(selectedSubject.id);
      } else {
        alert(response.message || "Failed to upload material");
      }
    } catch (error) {
      console.error("Error uploading material:", error);
      alert("Failed to upload material");
    } finally {
      setUploading(false);
    }
  };

  const activeBorder = selectedSubject?.border ?? "border-t-indigo-500";
  const activeIconBg = selectedSubject?.iconBg ?? "bg-indigo-100 text-indigo-600";

  // Only top 5 recent
  const recentMaterials = materials.slice(0, RECENT_LIMIT);

  if (subjectsLoading) {
    return (
      <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <span className="w-8 h-8 rounded-full border-4 border-indigo-200 border-t-indigo-500 animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Loading study materials…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {/* ── HEADER ── */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200
        shadow-sm transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">Study Material</h1>
            <p className="text-xs text-gray-400 hidden sm:block mt-0.5">
              Upload and manage learning resources.
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-2 text-xs font-bold
            bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full px-4 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {materials.length} Files · {selectedSubject?.code ?? "—"}
          </span>
        </div>
      </header>

      <div className={`pt-16 transition-all duration-300 ${open ? "ml-64" : "ml-20"}`}>
        <div className="px-8 py-8 flex flex-col gap-6">

          {/* PAGE TITLE */}
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Study Material</h2>
            <p className="text-sm text-gray-500 mt-1">Academic Year 2023–24</p>
          </div>

          {/* ── SUBJECT SELECTOR ── always visible */}
          <div className="bg-white rounded-2xl border border-gray-200 border-t-4
            border-t-indigo-500 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              <h2 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                Select Subject
              </h2>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {subjects.length === 0 ? (
                <p className="text-sm text-gray-400 col-span-full text-center py-6">
                  No subjects assigned.
                </p>
              ) : subjects.map((s) => {
                const isActive = selectedSubject?.id === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => handleSubjectSelect(s)}
                    className={`relative cursor-pointer rounded-2xl border p-5
                      transition-all duration-150
                      ${isActive
                        ? `border-t-4 ${s.border} border-x-gray-200 border-b-gray-200 bg-white shadow-md`
                        : "border border-gray-200 bg-white hover:shadow-sm hover:-translate-y-0.5"}`}
                  >
                    {isActive && (
                      <span className={`absolute top-3 right-3 w-6 h-6 ${s.check}
                        text-white rounded-full flex items-center justify-center text-xs font-bold`}>
                        ✓
                      </span>
                    )}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.iconBg}`}>
                      {s.icon}
                    </div>
                    <p className="font-extrabold text-gray-900 text-base">{s.code}</p>
                    <p className="text-sm text-gray-500 mb-3">{s.title}</p>
                    <div className="flex gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold border px-2.5 py-0.5 rounded-full ${s.badge}`}>
                        {s.class}
                      </span>
                      <span className="text-[10px] font-bold border px-2.5 py-0.5 rounded-full
                        bg-gray-50 text-gray-500 border-gray-200">
                        {s.sem}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── CONTENT GRID or ALL VIEW ── */}
          {showAll ? (
            <AllMaterialsView
              materials={materials}
              onBack={() => setShowAll(false)}
              activeIconBg={activeIconBg}
              activeBorder={activeBorder}
            />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

              {/* UPLOAD FORM */}
              <div className={`bg-white rounded-2xl border border-gray-200 border-t-4
                ${activeBorder} shadow-sm overflow-hidden`}>
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${activeIconBg}`}>
                    <MdCloudUpload size={16} />
                  </span>
                  <div>
                    <h3 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                      Upload New Material
                    </h3>
                    <p className="text-[10px] text-gray-400">
                      For {selectedSubject?.code ?? "—"}: {selectedSubject?.title ?? "Select a subject"}
                    </p>
                  </div>
                </div>
                <div className="p-6 flex flex-col gap-5">

                  {/* Title */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Material Title <span className="text-rose-400">*</span>
                    </label>
                    <input
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm
                        text-gray-700 placeholder-gray-300 focus:outline-none focus:ring-2
                        focus:ring-indigo-400 focus:border-transparent transition"
                      placeholder="e.g. Lecture 4 Slides"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>

                  {/* Description */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Description
                    </label>
                    <textarea
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm
                        text-gray-700 placeholder-gray-300 resize-none focus:outline-none
                        focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
                      rows={3}
                      placeholder="Optional brief description…"
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
                    />
                  </div>

                  {/* File upload */}
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Attach PDF <span className="text-rose-400">*</span>
                    </label>
                    <label className="border-2 border-dashed border-gray-200 rounded-xl p-6
                      flex flex-col items-center cursor-pointer hover:bg-gray-50
                      hover:border-indigo-300 transition group">
                      <span className={`w-10 h-10 rounded-xl flex items-center justify-center
                        mb-2 group-hover:opacity-80 transition ${activeIconBg}`}>
                        <MdCloudUpload size={20} />
                      </span>
                      <p className="text-sm font-semibold text-gray-600">
                        {file ? file.name : "Click to upload"}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">PDF, DOC · MAX 10MB</p>
                      <input
                        type="file"
                        hidden
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setFile(e.target.files[0])}
                      />
                    </label>
                  </div>

                  <button
                    onClick={handleUpload}
                    disabled={uploading || !selectedSubject}
                    className="w-full py-3 rounded-xl font-semibold text-sm text-white shadow-sm
                      bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all duration-150
                      disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {uploading ? "Uploading…" : "Upload Material →"}
                  </button>
                </div>
              </div>

              {/* UPLOADED MATERIALS — top 5 recent */}
              <div className={`bg-white rounded-2xl border border-gray-200 border-t-4
                ${activeBorder} shadow-sm overflow-hidden flex flex-col`}>
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    <h3 className="font-bold text-sm tracking-wide text-gray-800 uppercase">
                      Uploaded Materials
                    </h3>
                  </div>
                  <span className="text-[10px] font-bold border px-2.5 py-1 rounded-full
                    bg-indigo-50 text-indigo-600 border-indigo-200">
                    {recentMaterials.length} of {materials.length}
                  </span>
                </div>

                {/* Table header */}
                <div className="grid grid-cols-12 px-6 py-3 text-[10px] font-bold text-gray-400
                  uppercase tracking-widest border-b border-gray-100 bg-gray-50">
                  <div className="col-span-1">#</div>
                  <div className="col-span-7">Title</div>
                  <div className="col-span-3">Date</div>
                  <div className="col-span-1 text-right">Get</div>
                </div>

                {/* Rows */}
                <div className="flex-1 overflow-y-auto">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                      <span className="w-7 h-7 rounded-full border-4 border-indigo-200
                        border-t-indigo-500 animate-spin" />
                      <p className="text-sm text-gray-400 font-medium">Loading materials…</p>
                    </div>
                  ) : recentMaterials.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                      <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100
                        flex items-center justify-center mb-4">
                        <MdCloudUpload className="text-indigo-300" size={26} />
                      </div>
                      <p className="font-bold text-gray-600 text-sm">No materials yet</p>
                      <p className="text-gray-400 text-xs mt-1">
                        Upload the first file for this subject.
                      </p>
                    </div>
                  ) : (
                    recentMaterials.map((m, i) => (
                      <div
                        key={m.materialId ?? i}
                        className={`grid grid-cols-12 items-center px-6 py-4
                          hover:bg-gray-50 transition-colors duration-150
                          ${i !== recentMaterials.length - 1 ? "border-b border-gray-100" : ""}`}
                      >
                        {/* # */}
                        <div className="col-span-1">
                          <span className="w-6 h-6 rounded-lg bg-gray-100 flex items-center
                            justify-center text-[10px] font-bold text-gray-400">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                        </div>

                        {/* Title + description */}
                        <div className="col-span-7 pr-3">
                          <p className="font-semibold text-sm text-gray-900 leading-snug truncate">
                            {m.materialTitle}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-0.5 truncate">
                            {m.description || "No description"}
                          </p>
                        </div>

                        {/* Date */}
                        <div className="col-span-3 text-xs text-gray-400">
                          {m.uploadedAt
                            ? new Date(m.uploadedAt).toLocaleDateString("en-US", {
                                month: "short", day: "numeric", year: "numeric",
                              })
                            : "—"}
                        </div>

                        {/* Download */}
                        <div className="col-span-1 flex justify-end">
                          <a
                            href={m.fileUrl ? `${BASE_URL}${m.fileUrl}` : "#"}
                            target="_blank"
                            rel="noreferrer"
                            download
                            className={`w-8 h-8 rounded-xl flex items-center justify-center
                              hover:opacity-80 active:scale-95 transition-all ${activeIconBg}`}
                          >
                            <MdDownload size={15} />
                          </a>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
                  <button
                    onClick={() => setShowAll(true)}
                    className="w-full text-center text-sm font-semibold text-indigo-600
                      hover:text-indigo-700 transition"
                  >
                    View All History ({materials.length}) →
                  </button>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}