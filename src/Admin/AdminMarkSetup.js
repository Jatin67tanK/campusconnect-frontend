import { useState, useMemo, useEffect } from "react";
import {
  Plus, Pencil, Trash2, Search, BookOpen,
  ChevronDown, X, GripVertical, Save, ArrowLeft, AlertCircle, Filter
} from "lucide-react";
import { useSidebar } from "../Context/SidebarContext";
import axios from "../api/axiosConfig";
import { COMPONENT_TYPES } from "./marksData";

// ─── Tiny helpers ─────────────────────────────────────────────────────────────
function FieldLabel({ children, required }) {
  return (
    <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-1.5">
      {children}{required && <span className="text-rose-400 ml-0.5">*</span>}
    </label>
  );
}

function Input({ value, onChange, placeholder, error, disabled, type = "text", maxLength }) {
  return (
    <div>
      <input
        type={type}
        value={value}
        onChange={e => {
          let v = e.target.value;
          if (type === "number") v = v.replace(/[^0-9]/g, "");
          if (maxLength) v = v.slice(0, maxLength);
          onChange(v);
        }}
        disabled={disabled}
        placeholder={placeholder}
        className={`w-full h-10 px-3.5 rounded-xl border text-sm font-medium transition-all outline-none
          focus:border-blue-400 focus:ring-2 focus:ring-blue-50
          ${error ? "border-rose-300 bg-rose-50/30" : "border-gray-200"}
          ${disabled ? "bg-gray-50 text-gray-400 cursor-not-allowed" : "bg-white text-gray-800"}`}
      />
      {error && <p className="text-xs text-rose-500 mt-1 font-medium">{error}</p>}
    </div>
  );
}

function SelectField({ value, onChange, options, placeholder, error }) {
  return (
    <div>
      <div className="relative">
        <select value={value} onChange={e => onChange(e.target.value)}
          className={`w-full h-10 pl-3.5 pr-9 rounded-xl border text-sm font-medium appearance-none
            outline-none cursor-pointer transition-all
            focus:border-blue-400 focus:ring-2 focus:ring-blue-50
            ${error ? "border-rose-300 bg-rose-50/30" : "border-gray-200 bg-white"}`}>
          <option value="">{placeholder}</option>
          {options.map(o => (
            <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
          ))}
        </select>
        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>
      {error && <p className="text-xs text-rose-500 mt-1 font-medium">{error}</p>}
    </div>
  );
}

// ─── Filter dropdown ──────────────────────────────────────────────────────────
function FilterSelect({ label, value, onChange, options, minW = "140px" }) {
  return (
    <div className="relative" style={{ minWidth: minW }}>
      <select value={value} onChange={e => onChange(e.target.value)}
        className={`w-full h-10 pl-3 pr-8 rounded-xl border text-sm font-medium appearance-none cursor-pointer outline-none transition-all
          ${value ? "border-blue-300 bg-blue-50 text-blue-700" : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"}`}>
        <option value="">{label}</option>
        {options.map(o => (
          <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
        ))}
      </select>
      <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
    </div>
  );
}

// ─── Component row in modal ───────────────────────────────────────────────────
function ComponentRow({ comp, index, onChange, onDelete, errors }) {
  return (
    <div className="grid items-start gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100 group"
      style={{ gridTemplateColumns: "24px 1fr 1fr 100px 40px" }}>
      <div className="flex items-center justify-center h-10 text-gray-300 cursor-grab">
        <GripVertical size={16} />
      </div>
      <div>
        <FieldLabel>Name</FieldLabel>
        <Input value={comp.name} onChange={v => onChange(index, "name", v)}
          placeholder="e.g. Assignment 1" error={errors?.[`comp_${index}_name`]} />
      </div>
      <div>
        <FieldLabel>Type</FieldLabel>
        <SelectField value={comp.type} onChange={v => onChange(index, "type", v)}
          placeholder="Select Type" options={COMPONENT_TYPES} error={errors?.[`comp_${index}_type`]} />
      </div>
      <div>
        <FieldLabel>Max Marks</FieldLabel>
        <Input type="number" value={comp.maxMarks} onChange={v => onChange(index, "maxMarks", v)}
          placeholder="e.g. 20" maxLength={3} error={errors?.[`comp_${index}_maxMarks`]} />
      </div>
      <div className="flex items-end pb-0.5">
        <button onClick={() => onDelete(index)}
          className="h-10 w-10 flex items-center justify-center rounded-xl text-gray-300 hover:text-rose-500 hover:bg-rose-50 transition-all">
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}

// ─── Subject modal ────────────────────────────────────────────────────────────
function SubjectModal({ data, onClose, onSave }) {
  const isEdit    = !!data?.id;
  const blankComp = () => ({ tempId: `new-${Date.now()}-${Math.random()}`, name: "", type: "", maxMarks: "" });

  const [form, setForm] = useState({
    name:       data?.name       || "",
    components: data?.components?.map(c => ({ ...c, tempId: c.id })) || [blankComp()],
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const totalMax = form.components.reduce((s, c) => s + (parseInt(c.maxMarks) || 0), 0);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Subject name required";
    form.components.forEach((c, i) => {
      if (!String(c.name || "").trim())                                 e[`comp_${i}_name`]     = "Required";
      if (!c.type)                                                       e[`comp_${i}_type`]     = "Required";
      if (!c.maxMarks || isNaN(c.maxMarks) || Number(c.maxMarks) <= 0)  e[`comp_${i}_maxMarks`] = "Required";
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCompChange = (i, field, val) =>
    setForm(f => { const c = [...f.components]; c[i] = { ...c[i], [field]: val }; return { ...f, components: c }; });

  const addComp = () => { if (form.components.length >= 6) return; setForm(f => ({ ...f, components: [...f.components, blankComp()] })); };
  const delComp = (i) => setForm(f => ({ ...f, components: f.components.filter((_, j) => j !== i) }));

  const submit = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave({
        name: form.name,
        components: form.components.map(c => ({
          name: c.name, type: c.type, maxMarks: parseInt(c.maxMarks),
        })),
      }, data?.id);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[92vh]">
        <div className="px-7 py-5 border-b border-gray-100 flex items-start justify-between shrink-0">
          <div>
            <h2 className="text-lg font-black text-gray-900">{isEdit ? "Edit Subject" : "Add New Subject"}</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {isEdit ? "Update subject name and mark components." : "Define a subject and its internal mark components."}
            </p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-gray-100 text-gray-400">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto p-7 flex flex-col gap-5">
          <div>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Subject Information</h3>
            <FieldLabel required>Subject Name</FieldLabel>
            <Input value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))}
              placeholder="e.g. Data Structures & Algorithms" error={errors.name} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Mark Components</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">Define what constitutes internal marks for this subject.</p>
              </div>
              <div className="flex items-center gap-3">
                {totalMax > 0 && (
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full border
                    ${totalMax === 100 ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : totalMax > 100   ? "bg-rose-50 text-rose-600 border-rose-200"
                    :                    "bg-blue-50 text-blue-600 border-blue-200"}`}>
                    Total: {totalMax}/100
                  </span>
                )}
                <button onClick={addComp} disabled={form.components.length >= 6}
                  className="h-8 px-3.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-blue-700 disabled:opacity-40">
                  <Plus size={13} /> Add Component
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {form.components.map((comp, i) => (
                <ComponentRow key={comp.tempId || i} comp={comp} index={i}
                  onChange={handleCompChange} onDelete={delComp} errors={errors} />
              ))}
            </div>

            {form.components.length === 0 && (
              <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-2xl">
                <p className="text-sm text-gray-400 font-medium">No components added yet.</p>
                <button onClick={addComp} className="mt-2 text-sm text-blue-500 font-bold hover:underline">
                  + Add first component
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="px-7 py-4 border-t border-gray-100 flex items-center justify-between shrink-0">
          <p className="text-xs text-gray-400">
            {form.components.length} component{form.components.length !== 1 ? "s" : ""} ·{" "}
            Max total: <span className="font-bold text-gray-600">{totalMax} marks</span>
          </p>
          <div className="flex gap-3">
            <button onClick={onClose}
              className="h-10 px-5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50">
              Cancel
            </button>
            <button onClick={submit} disabled={saving}
              className="h-10 px-6 rounded-xl bg-blue-600 text-white text-sm font-black hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-60">
              <Save size={15} /> {saving ? "Saving…" : isEdit ? "Update Subject" : "Save Subject"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function AdminMarkSetup({ onNavigate }) {
  const { open } = useSidebar();
  const [subjects,       setSubjects]       = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [search,         setSearch]         = useState("");
  const [showModal,      setShowModal]      = useState(false);
  const [editData,       setEditData]       = useState(null);
  const [deleteConfirm,  setDeleteConfirm]  = useState(null);

  // ── Filter state — all values derived from backend data ──────────────────
  const [fSemester,      setFSemester]      = useState("");
  const [fCourse,        setFCourse]        = useState("");
  const [fFaculty,       setFFaculty]       = useState("");
  const [fSetupStatus,   setFSetupStatus]   = useState(""); // "configured" | "missing"
  const [fComponentType, setFComponentType] = useState(""); // "Exam" | "Quiz" etc.
  const [fMarksRange,    setFMarksRange]    = useState(""); // "0-50" | "51-100" | "101+"

  useEffect(() => { fetchSubjects(); }, []);

  const fetchSubjects = async () => {
    try {
      const { data } = await axios.get("/api/admin/internal-marks/subjects");
      setSubjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("fetchSubjects:", err);
      setSubjects([]);
    } finally {
      setLoading(false);
    }
  };

  // ── Derive all filter options from backend data ──────────────────────────
  const semesterOptions = useMemo(() =>
    [...new Set(subjects.map(s => s.semester).filter(Boolean))]
      .sort((a, b) => Number(a) - Number(b))
      .map(v => ({ value: String(v), label: `Sem ${v}` })),
  [subjects]);

  const courseOptions = useMemo(() =>
    [...new Set(subjects.map(s => s.course ?? s.courseName).filter(Boolean))]
      .sort()
      .map(v => ({ value: v, label: v })),
  [subjects]);

  const facultyOptions = useMemo(() =>
    [...new Set(subjects.map(s => s.facultyName ?? s.faculty?.name).filter(Boolean))]
      .sort()
      .map(v => ({ value: v, label: v })),
  [subjects]);

  // Component types that actually exist in the data
  const componentTypeOptions = useMemo(() => {
    const types = new Set();
    subjects.forEach(s => s.components?.forEach(c => { if (c.type) types.add(c.type); }));
    return [...types].sort().map(v => ({ value: v, label: v }));
  }, [subjects]);

  const marksRangeOptions = [
    { value: "0-50",  label: "0 – 50 marks"   },
    { value: "51-100",label: "51 – 100 marks"  },
    { value: "101+",  label: "101+ marks"      },
  ];

  const setupStatusOptions = [
    { value: "configured", label: "Configured"     },
    { value: "missing",    label: "Missing Setup"  },
  ];

  // ── Apply all filters ────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return subjects.filter(s => {
      const totalMax = s.components?.reduce((a, c) => a + (parseInt(c.maxMarks) || 0), 0) ?? 0;

      if (q && !s.name?.toLowerCase().includes(q)
            && !s.facultyName?.toLowerCase().includes(q)
            && !s.faculty?.name?.toLowerCase().includes(q)
            && !s.course?.toLowerCase().includes(q)
            && !String(s.id).includes(q))
        return false;

      if (fSemester && String(s.semester) !== fSemester)
        return false;

      if (fCourse && (s.course ?? s.courseName) !== fCourse)
        return false;

      if (fFaculty && (s.facultyName ?? s.faculty?.name) !== fFaculty)
        return false;

      if (fSetupStatus === "configured" && !(s.components?.length > 0)) return false;
      if (fSetupStatus === "missing"    &&   s.components?.length > 0)  return false;

      if (fComponentType && !s.components?.some(c => c.type === fComponentType))
        return false;

      if (fMarksRange) {
        if (fMarksRange === "0-50"   && !(totalMax <= 50))   return false;
        if (fMarksRange === "51-100" && !(totalMax >= 51 && totalMax <= 100)) return false;
        if (fMarksRange === "101+"   && !(totalMax > 100))   return false;
      }

      return true;
    });
  }, [subjects, search, fSemester, fCourse, fFaculty, fSetupStatus, fComponentType, fMarksRange]);

  const activeFilterCount = [fSemester, fCourse, fFaculty, fSetupStatus, fComponentType, fMarksRange]
    .filter(Boolean).length;

  const clearAllFilters = () => {
    setSearch(""); setFSemester(""); setFCourse(""); setFFaculty("");
    setFSetupStatus(""); setFComponentType(""); setFMarksRange("");
  };

  // ── Save subject ──────────────────────────────────────────────────────────
  const saveSubject = async (payload, subjectId) => {
    try {
      if (subjectId) {
        const { data } = await axios.put(`/api/admin/internal-marks/subjects/${subjectId}`, payload);
        setSubjects(prev => prev.map(s => s.id === subjectId ? data : s));
      } else {
        const { data } = await axios.post("/api/admin/internal-marks/subjects", payload);
        setSubjects(prev => [data, ...prev]);
      }
      setShowModal(false);
      setEditData(null);
    } catch (err) {
      console.error("saveSubject:", err);
      alert("Failed to save subject. Check console for details.");
    }
  };

  const deleteSubject = async (subject) => {
    try {
      await axios.delete(`/api/admin/internal-marks/subjects/${subject.id}`);
      setSubjects(prev => prev.filter(s => s.id !== subject.id));
      setDeleteConfirm(null);
    } catch (err) {
      console.error("deleteSubject:", err);
      alert("Failed to delete subject.");
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F4F6FB] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-gray-400 text-sm font-medium">Loading subjects…</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F6FB] font-sans">

      {/* Header */}
      <header className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-200 shadow-sm z-30 transition-all duration-300 ${open ? "left-64" : "left-20"}`}>
        <div className="h-full px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => onNavigate?.("overview")}
              className="w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-500">
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Mark Setup — Subjects & Components</h1>
              <p className="text-xs text-gray-400 mt-0.5">Define subjects and their internal mark structure</p>
            </div>
          </div>
          <button onClick={() => { setEditData(null); setShowModal(true); }}
            className="h-9 px-5 rounded-xl bg-blue-600 text-white text-sm font-black hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-2">
            <Plus size={15} /> Add Subject
          </button>
        </div>
      </header>

      <div className={`transition-all duration-300`}>

        {/* Hero */}
        <div className="w-full px-8 py-7 relative overflow-hidden"
          style={{ background: "linear-gradient(135deg,#0f172a 0%,#1e3a5f 60%,#1e40af 100%)" }}>
          <div className="absolute -top-8 -right-8 w-44 h-44 rounded-full bg-white/5 pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-black text-white">Mark Setup</h2>
              <p className="text-blue-300 text-sm mt-1">Configure subjects and their internal mark components for faculty entry.</p>
            </div>
            <div className="flex gap-3">
              {[
                { label: "Total Subjects",  value: subjects.length,                                       color: "bg-white/10"       },
                { label: "Configured",      value: subjects.filter(s => s.components?.length > 0).length, color: "bg-emerald-500/20" },
                { label: "Missing Setup",   value: subjects.filter(s => !s.components?.length).length,    color: "bg-rose-400/20"    },
              ].map(s => (
                <div key={s.label} className={`${s.color} border border-white/15 rounded-2xl px-4 py-3 text-center min-w-[110px]`}>
                  <p className="text-2xl font-black text-white">{s.value}</p>
                  <p className="text-[10px] font-bold text-blue-300 uppercase tracking-widest mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 flex flex-col gap-4">

          {/* ── Filter bar ── */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-5 py-4">
            {/* Row 1: search + quick filters */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search subject, faculty, course, ID…"
                  className="w-full h-10 pl-9 pr-4 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-blue-400" />
              </div>

              {/* Setup status quick chips */}
              <div className="flex gap-1.5">
                {[
                  { val:"",           label:"All",            bg:"bg-gray-100 text-gray-600"             },
                  { val:"configured", label:"✓ Configured",   bg:"bg-emerald-50 text-emerald-700 border border-emerald-200" },
                  { val:"missing",    label:"⚠ Missing",      bg:"bg-amber-50 text-amber-700 border border-amber-200"      },
                ].map(chip => (
                  <button key={chip.val} onClick={() => setFSetupStatus(chip.val)}
                    className={`h-10 px-3 rounded-xl text-xs font-bold transition-all
                      ${fSetupStatus === chip.val ? chip.bg + " shadow-sm" : "bg-gray-50 text-gray-500 hover:bg-gray-100"}`}>
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs text-gray-400 font-medium">{filtered.length} of {subjects.length}</span>
                {(activeFilterCount > 0 || search) && (
                  <button onClick={clearAllFilters}
                    className="h-10 px-4 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-50 border border-rose-100">
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {/* Row 2: dropdown filters — all values from backend */}
            <div className="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-gray-100">
              <div className="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <Filter size={11}/> Filters:
              </div>

              <FilterSelect
                label="All Semesters"
                value={fSemester}
                onChange={setFSemester}
                options={semesterOptions}
                minW="140px"
              />

              <FilterSelect
                label="All Courses"
                value={fCourse}
                onChange={setFCourse}
                options={courseOptions}
                minW="150px"
              />

              <FilterSelect
                label="All Faculty"
                value={fFaculty}
                onChange={setFFaculty}
                options={facultyOptions}
                minW="160px"
              />

              <FilterSelect
                label="Component Type"
                value={fComponentType}
                onChange={setFComponentType}
                options={componentTypeOptions}
                minW="155px"
              />

              <FilterSelect
                label="Marks Range"
                value={fMarksRange}
                onChange={setFMarksRange}
                options={marksRangeOptions}
                minW="145px"
              />
            </div>

            {/* Active filter pills */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active:</span>
                {[
                  { val: fSemester,      clear: () => setFSemester(""),      label: semesterOptions.find(o => o.value === fSemester)?.label           },
                  { val: fCourse,        clear: () => setFCourse(""),        label: fCourse                                                           },
                  { val: fFaculty,       clear: () => setFFaculty(""),       label: fFaculty                                                          },
                  { val: fSetupStatus,   clear: () => setFSetupStatus(""),   label: setupStatusOptions.find(o => o.value === fSetupStatus)?.label     },
                  { val: fComponentType, clear: () => setFComponentType(""), label: `Type: ${fComponentType}`                                         },
                  { val: fMarksRange,    clear: () => setFMarksRange(""),    label: marksRangeOptions.find(o => o.value === fMarksRange)?.label       },
                ].filter(f => f.val).map((f, i) => (
                  <span key={i}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-blue-50 text-blue-600 border border-blue-200 rounded-full px-2.5 py-0.5">
                    {f.label}
                    <button onClick={f.clear} className="hover:text-blue-900 ml-0.5">
                      <X size={10} strokeWidth={3}/>
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Subject cards */}
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm py-20 text-center">
              <BookOpen size={40} className="mx-auto text-gray-200 mb-3" />
              <p className="font-bold text-gray-400">No subjects match your filters</p>
              {(activeFilterCount > 0 || search) && (
                <button onClick={clearAllFilters} className="mt-3 text-sm text-blue-500 font-semibold hover:underline">
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map(s => {
                const totalMax = s.components?.reduce((acc, c) => acc + (parseInt(c.maxMarks) || 0), 0) || 0;
                const hasComps = s.components?.length > 0;
                const facultyName = s.facultyName ?? s.faculty?.name;
                const courseName  = s.course ?? s.courseName;
                return (
                  <div key={s.id}
                    className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md hover:border-blue-200 transition-all duration-200 group">

                    {/* Card header */}
                    <div className="px-5 py-4 border-b border-gray-100 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                          <BookOpen size={17} className="text-indigo-500" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-black text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-lg">
                              ID: {s.id}
                            </span>
                            {s.semester && (
                              <span className="text-xs text-gray-400 font-medium bg-gray-100 px-2 py-0.5 rounded-lg">
                                Sem {s.semester}
                              </span>
                            )}
                            {!hasComps && (
                              <span className="text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                ⚠ No Setup
                              </span>
                            )}
                          </div>
                          <p className="font-bold text-gray-900 text-sm mt-1 leading-snug">{s.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {[courseName, facultyName].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                      </div>
                      {/* Action buttons */}
                      <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button onClick={() => { setEditData(s); setShowModal(true); }}
                          className="w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 text-gray-400 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => setDeleteConfirm(s)}
                          className="w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 text-gray-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Components list */}
                    <div className="px-5 py-4">
                      {hasComps ? (
                        <div className="flex flex-col gap-2">
                          {s.components.map((c, i) => {
                            const typeColors = {
                              Exam:       "bg-indigo-100 text-indigo-700",
                              Assignment: "bg-emerald-100 text-emerald-700",
                              Quiz:       "bg-amber-100 text-amber-700",
                              Practical:  "bg-purple-100 text-purple-700",
                            };
                            return (
                              <div key={c.id || i} className="flex items-center justify-between py-1.5">
                                <div className="flex items-center gap-2.5">
                                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black ${typeColors[c.type] || "bg-gray-100 text-gray-700"}`}>
                                    {c.type?.[0] || "?"}
                                  </span>
                                  <div>
                                    <p className="text-sm font-semibold text-gray-800 leading-none">{c.name}</p>
                                    <p className="text-[10px] text-gray-400 font-medium mt-0.5">{c.type}</p>
                                  </div>
                                </div>
                                <span className="text-sm font-black text-gray-700">
                                  {c.maxMarks}<span className="text-xs font-medium text-gray-400 ml-0.5">marks</span>
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 py-2">
                          <AlertCircle size={15} className="text-amber-400 shrink-0" />
                          <p className="text-xs text-amber-600 font-medium">No mark components configured yet.</p>
                        </div>
                      )}
                    </div>

                    {/* Card footer */}
                    {hasComps && (
                      <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs text-gray-400 font-medium">
                          {s.components.length} component{s.components.length !== 1 ? "s" : ""}
                        </span>
                        <span className={`text-sm font-black
                          ${totalMax === 100 ? "text-emerald-600" : totalMax > 100 ? "text-rose-600" : "text-gray-700"}`}>
                          Total: {totalMax} marks
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit modal */}
      {showModal && (
        <SubjectModal
          data={editData}
          onClose={() => { setShowModal(false); setEditData(null); }}
          onSave={saveSubject}
        />
      )}

      {/* Delete confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-7 text-center">
            <div className="w-14 h-14 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} className="text-rose-500" />
            </div>
            <h3 className="font-black text-gray-900 text-lg">Delete Subject?</h3>
            <p className="text-sm text-gray-400 mt-2">
              This will permanently remove{" "}
              <strong className="text-gray-700">{deleteConfirm.name}</strong>{" "}
              and all its mark components. This cannot be undone.
            </p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 h-11 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={() => deleteSubject(deleteConfirm)}
                className="flex-1 h-11 rounded-xl bg-rose-500 text-white text-sm font-black hover:bg-rose-600 active:scale-95 transition-all">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}