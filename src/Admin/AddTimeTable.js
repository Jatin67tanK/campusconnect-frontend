import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const toMinutes = (time) => { const [h, m] = time.split(":").map(Number); return h * 60 + m; };

export default function AddTimeTable() {
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [form, setForm] = useState({
    classId: "", subjectId: "", facultyId: "",
    day: "", startTime: "", endTime: "", room: "",
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("admin/classes").then((r) => setClasses(r.data.data || []));
    api.get("admin/faculties").then((r) => setFaculties(r.data.data || []));
  }, []);

  useEffect(() => {
    if (form.classId) {
      api.get(`admin/subjects?classId=${form.classId}`)
        .then((r) => setSubjects(r.data.data || []));
    } else {
      setSubjects([]);
    }
  }, [form.classId]);

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev, [key]: value,
      ...(key === "classId" && { subjectId: "" }),
    }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.classId) e.classId = "Class is required";
    if (!form.subjectId) e.subjectId = "Subject is required";
    if (!form.facultyId) e.facultyId = "Faculty is required";
    if (!form.day) e.day = "Day is required";
    if (!form.startTime) e.startTime = "Start time is required";
    if (!form.endTime) e.endTime = "End time is required";
    if (!form.room.trim()) e.room = "Room is required";

    if (form.startTime && form.endTime) {
      const start = toMinutes(form.startTime);
      const end = toMinutes(form.endTime);
      if (start >= end) e.endTime = "End time must be after start time";
      else if (end - start < 30) e.endTime = "Session must be at least 30 minutes";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      setSaving(true);
      await api.post("admin/timetable", {
        classId: Number(form.classId),
        subjectId: Number(form.subjectId),
        facultyId: Number(form.facultyId),
        day: form.day,
        timeSlot: `${form.startTime} - ${form.endTime}`,
        room: form.room,
      });
      navigate("/admin/timetablemanagement");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add timetable entry");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="bg-white rounded-xl border shadow-sm p-6 space-y-6 max-w-5xl">

        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Add Timetable Entry</h1>
          <p className="text-sm text-blue-600">Schedule a new academic session.</p>
        </div>

        <div className="grid grid-cols-2 gap-5">

          <Field label="Class (Course / Sem / Section)" error={errors.classId}>
            <select className="input" value={form.classId} onChange={(e) => handleChange("classId", e.target.value)}>
              <option value="">Select Class</option>
              {classes.map((c) => (
                <option key={c.classId} value={c.classId}>
                  {c.course?.courseName} — Sem {c.semester} — Sec {c.section}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Subject" error={errors.subjectId}>
            <select className="input" value={form.subjectId} onChange={(e) => handleChange("subjectId", e.target.value)} disabled={!form.classId}>
              <option value="">{form.classId ? "Select Subject" : "Select class first"}</option>
              {subjects.map((s) => (
                <option key={s.subjectId} value={s.subjectId}>{s.subjectName}</option>
              ))}
            </select>
          </Field>

          <Field label="Faculty" error={errors.facultyId}>
            <select className="input" value={form.facultyId} onChange={(e) => handleChange("facultyId", e.target.value)}>
              <option value="">Select Faculty</option>
              // ── BUG FIX: was f.fullName ────────────────────────────────────────────
              {faculties.map((f) => (
                <option key={f.facultyId} value={f.facultyId}>{f.facultyName}</option>
              ))}
            </select>
          </Field>

          <Field label="Day" error={errors.day}>
            <select className="input" value={form.day} onChange={(e) => handleChange("day", e.target.value)}>
              <option value="">Select Day</option>
              {days.map((d) => <option key={d}>{d}</option>)}
            </select>
          </Field>

          <Field label="Start Time" error={errors.startTime}>
            <input type="time" className="input" value={form.startTime} onChange={(e) => handleChange("startTime", e.target.value)} />
          </Field>

          <Field label="End Time" error={errors.endTime}>
            <input type="time" className="input" value={form.endTime} onChange={(e) => handleChange("endTime", e.target.value)} />
          </Field>

        </div>

        <Field label="Room / Classroom" error={errors.room}>
          <input type="text" className="input" placeholder="e.g. L-204, Lab-01" value={form.room} onChange={(e) => handleChange("room", e.target.value)} />
        </Field>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button onClick={() => navigate("/admin/timetablemanagement")} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? "Saving..." : "Add Timetable Entry"}
          </button>
        </div>

      </div>
    </div>
  );
}

function Field({ label, children, error }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-gray-700">{label} *</label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}