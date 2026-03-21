import { useState, useEffect } from "react";
import {
  MdCode,
  MdDataObject,
  MdStorage,
  MdCloudUpload,
  MdDownload,
  MdMenuBook,
} from "react-icons/md";
import { useSidebar } from "../Context/SidebarContext";
import * as facultyApi from "../api/facultyApi";

export default function StudyMaterial() {
  const { open } = useSidebar();

  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState(null);

  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const data = await facultyApi.getFacultySubjects();
        if (Array.isArray(data)) {
          const formattedSubjects = data.map((s, i) => ({
            id: s.subjectId,
            code: `SUB-${s.subjectId}`,
            title: s.subjectName,
            class: `Sem ${s.semester}`,
            sem: `SEM ${s.semester}`,
            icon: getIcon(i),
          }));
          setSubjects(formattedSubjects);
          if (formattedSubjects.length > 0) {
            setSelectedSubject(formattedSubjects[0]);
            loadMaterials(formattedSubjects[0].id);
          }
        }
      } catch (error) {
        console.error("Error fetching subjects:", error);
      }
    };

    fetchSubjects();
  }, []);

  const getIcon = (index) => {
    const icons = [
      <MdCode size={22} />,
      <MdDataObject size={22} />,
      <MdStorage size={22} />,
    ];
    return icons[index % icons.length];
  };

  const loadMaterials = async (subjectId) => {
    try {
      setLoading(true);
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

  const handleUpload = async () => {
    if (!title || !file) {
      alert("Please enter title and attach file");
      return;
    }

    if (!selectedSubject) {
      alert("Please select a subject");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("materialTitle", title);
      formData.append("description", desc);
      formData.append("subjectId", selectedSubject.id);
      formData.append("file", file);

      const response = await facultyApi.createStudyMaterial(formData);

      if (response.status === "SUCCESS") {
        alert("Material uploaded successfully!");
        setTitle("");
        setDesc("");
        setFile(null);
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

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      <header
        className={`fixed top-0 right-0 h-16 bg-white border-b
        transition-all duration-300 z-30
        ${open ? "left-64" : "left-20"}`}
      >
        <div className="h-full px-10 flex items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Study Material</h1>
            <p className="text-sm text-gray-500 hidden sm:block">
              Upload and manage learning resources
            </p>
          </div>
        </div>
      </header>

      <main
        className={`pt-24 px-10 pb-16 transition-all duration-300
        ${open ? "ml-64" : "ml-20"}`}
      >
        <div className="w-full space-y-10">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* SUBJECT SELECTOR */}
            <div className="xl:col-span-2">
              <h2 className="font-semibold text-lg mb-6">Select Subject</h2>

              <div className="flex gap-7 overflow-x-auto">
                {subjects.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setSelectedSubject(s);
                      loadMaterials(s.id);
                    }}
                    className={`flex-1 min-w-[260px] relative cursor-pointer bg-white border rounded-2xl p-8 transition
                    ${
                      selectedSubject?.id === s.id
                        ? "border-blue-500 shadow"
                        : "border-gray-200 hover:shadow-sm"
                    }`}
                  >
                    {selectedSubject?.id === s.id && (
                      <div className="absolute top-4 right-4 w-7 h-7 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">
                        ✓
                      </div>
                    )}

                    <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-6">
                      {s.icon}
                    </div>

                    <h3 className="font-bold text-lg">{s.code}</h3>

                    <p className="text-gray-500 text-sm mb-4">{s.title}</p>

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

            {/* RIGHT ANALYTICS PANEL */}
            <div className="bg-white rounded-2xl border shadow-sm p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <MdMenuBook size={22} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">Active Subject</p>
                  <p className="font-semibold text-gray-900">
                    {selectedSubject?.code || "None"}
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <StatRow label="Materials" value={materials.length} />
                <StatRow label="Semester" value={selectedSubject?.sem || "N/A"} />
                <StatRow label="Class" value={selectedSubject?.class || "N/A"} />
              </div>

              <div className="mt-7 pt-5 border-t">
                <p className="text-xs text-gray-400">Subject Title</p>
                <p className="text-sm font-medium text-gray-800">
                  {selectedSubject?.title || "No subject selected"}
                </p>
              </div>
            </div>
          </div>

          {/* CONTENT GRID */}
          <div className="grid gap-9 grid-cols-1 xl:grid-cols-2">
            {/* UPLOAD FORM */}
            <div className="bg-white border rounded-2xl p-10 shadow-sm">
              <h3 className="font-semibold text-lg">Upload New Material</h3>

              <p className="text-sm text-gray-500 mb-8">
                For {selectedSubject?.code || "Selected Subject"}:{" "}
                {selectedSubject?.title || ""}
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
                    accept=".pdf,.doc,.docx"
                  />
                </label>

                <button
                  onClick={handleUpload}
                  disabled={uploading || !selectedSubject}
                  className="w-full bg-blue-600 text-white py-4 rounded-xl font-medium hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {uploading ? "Uploading..." : "Upload Material"}
                </button>
              </div>
            </div>

            {/* MATERIAL LIST */}
            <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-7 border-b flex justify-between">
                <h3 className="font-semibold text-lg">Uploaded Materials</h3>
                <span className="text-sm text-gray-500">
                  Total: {materials.length}
                </span>
              </div>

              {loading ? (
                <div className="p-7 text-center text-gray-500">Loading...</div>
              ) : materials.length === 0 ? (
                <div className="p-7 text-center text-gray-500">
                  No materials uploaded yet
                </div>
              ) : (
                materials.map((m) => (
                  <div
                    key={m.materialId}
                    className="flex justify-between items-center px-7 py-6 border-b hover:bg-gray-50 transition"
                  >
                    <div>
                      <p className="font-semibold">{m.materialTitle}</p>
                      <p className="text-sm text-gray-500">
                        {m.description || "No description"}
                      </p>
                    </div>

                    <MdDownload className="text-blue-600 cursor-pointer text-xl" />
                  </div>
                ))
              )}
            </div>
          </div>

          <p className="text-center text-gray-400 mt-20 text-sm">
            © 2024 CampusConnect. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
}

function StatRow({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold text-gray-900">{value}</span>
    </div>
  );
}