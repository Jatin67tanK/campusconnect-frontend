import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const toMinutes = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

export default function AddTimeTable() {
  const navigate = useNavigate();

  const [classes,   setClasses]   = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [subjects,  setSubjects]  = useState([]);

  const [form, setForm] = useState({
    classId: "", subjectId: "", facultyId: "",
    day: "", startTime: "", endTime: "", room: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  // Load classes and faculties on mount
  useEffect(() => {
    api.get("/admin/classes")
       .then((r) => setClasses(r.data?.data || []))
       .catch((e) => console.error("Failed to load classes", e));

    api.get("/admin/faculties")
       .then((r) => setFaculties(r.data?.data || []))
       .catch((e) => console.error("Failed to load faculties", e));
  }, []);

  // Load subjects when class changes
  useEffect(() => {
    if (!form.classId) { setSubjects([]); return; }
    api.get(`/admin/subjects?classId=${form.classId}`)
       .then((r) => setSubjects(r.data?.data || []))
       .catch((e) => console.error("Failed to load subjects", e));
  }, [form.classId]);

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "classId" && { subjectId: "" }),
    }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
    setServerError("");
  };

  const validate = () => {
    const e = {};
    if (!form.classId)        e.classId    = "Class is required";
    if (!form.subjectId)      e.subjectId  = "Subject is required";
    if (!form.facultyId)      e.facultyId  = "Faculty is required";
    if (!form.day)            e.day        = "Day is required";
    if (!form.startTime)      e.startTime  = "Start time is required";
    if (!form.endTime)        e.endTime    = "End time is required";
    if (!form.room.trim())    e.room       = "Room is required";

    if (form.startTime && form.endTime) {
      const start = toMinutes(form.startTime);
      const end   = toMinutes(form.endTime);
      if (start >= end)      e.endTime = "End time must be after start time";
      else if (end - start < 30) e.endTime = "Session must be at least 30 minutes";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    setServerError("");
    try {
      // POST /admin/timetable/create
      // Body fields match TimetableCreateDTO exactly:
      //   classId, subjectId, facultyId, day, timeSlot, room
      await api.post("/admin/timetable/create", {
        classId:   Number(form.classId),
        subjectId: Number(form.subjectId),
        facultyId: Number(form.facultyId),
        day:       form.day,
        timeSlot:  `${form.startTime} - ${form.endTime}`,
        room:      form.room.trim(),
      });
      navigate("/admin/timetablemanagement");
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to add timetable entry. Please try again.";
      setServerError(msg);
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

        {/* Server-side error banner */}
        {serverError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-5">

          {/* Class */}
          <Field label="Class (Course / Sem / Section)" error={errors.classId}>
            <select
              className="input"
              value={form.classId}
              onChange={(e) => handleChange("classId", e.target.value)}
            >
              <option value="">Select Class</option>
              {classes.map((c) => (
                <option key={c.classId} value={c.classId}>
                  {c.course?.courseName} — Sem {c.semester} — Sec {c.section}
                </option>
              ))}
            </select>
          </Field>

          {/* Subject — disabled until class chosen */}
          <Field label="Subject" error={errors.subjectId}>
            <select
              className="input"
              value={form.subjectId}
              onChange={(e) => handleChange("subjectId", e.target.value)}
              disabled={!form.classId}
            >
              <option value="">{form.classId ? "Select Subject" : "Select class first"}</option>
              {subjects.map((s) => (
                <option key={s.subjectId} value={s.subjectId}>{s.subjectName}</option>
              ))}
            </select>
          </Field>

          {/* Faculty */}
          <Field label="Faculty" error={errors.facultyId}>
            <select
              className="input"
              value={form.facultyId}
              onChange={(e) => handleChange("facultyId", e.target.value)}
            >
              <option value="">Select Faculty</option>
              {faculties.map((f) => (
                <option key={f.facultyId} value={f.facultyId}>{f.facultyName}</option>
              ))}
            </select>
          </Field>

          {/* Day */}
          <Field label="Day" error={errors.day}>
            <select
              className="input"
              value={form.day}
              onChange={(e) => handleChange("day", e.target.value)}
            >
              <option value="">Select Day</option>
              {days.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>

          {/* Start Time */}
          <Field label="Start Time" error={errors.startTime}>
            <input
              type="time"
              className="input"
              value={form.startTime}
              onChange={(e) => handleChange("startTime", e.target.value)}
            />
          </Field>

          {/* End Time */}
          <Field label="End Time" error={errors.endTime}>
            <input
              type="time"
              className="input"
              value={form.endTime}
              onChange={(e) => handleChange("endTime", e.target.value)}
            />
          </Field>

        </div>

        {/* Room — full width */}
        <Field label="Room / Classroom" error={errors.room}>
          <input
            type="text"
            className="input"
            placeholder="e.g. L-204, Lab-01"
            value={form.room}
            onChange={(e) => handleChange("room", e.target.value)}
          />
        </Field>

        {/* Time slot preview */}
        {form.startTime && form.endTime && !errors.endTime && (
          <p className="text-xs text-gray-400">
            Time slot: <span className="font-semibold text-gray-600">{form.startTime} - {form.endTime}</span>
          </p>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={() => navigate("/admin/timetablemanagement")}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary disabled:opacity-50"
          >
            {saving ? "Saving…" : "Add Timetable Entry"}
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