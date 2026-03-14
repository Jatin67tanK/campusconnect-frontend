import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/axiosConfig";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const toMinutes = (time) => {
  if (!time) return 0;
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const parseTimeSlot = (timeSlot) => {
  if (!timeSlot) return { startTime: "", endTime: "" };
  const parts = timeSlot.split(" - ");
  return { startTime: parts[0]?.trim() || "", endTime: parts[1]?.trim() || "" };
};

export default function EditTimeTable() {
  const navigate  = useNavigate();
  const { state } = useLocation();

  // ── state.entry passed from list, OR fetch by id if state lost on refresh
  const entryFromState = state?.entry;
  const entryId        = state?.entryId || entryFromState?.timetableId;

  const [entry,     setEntry]     = useState(entryFromState || null);
  const [classes,   setClasses]   = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [subjects,  setSubjects]  = useState([]);
  const [pageLoading, setPageLoading] = useState(!entryFromState);

  const [form, setForm] = useState({
    classId:   entryFromState?.classMaster?.classId  || "",
    subjectId: entryFromState?.subject?.subjectId    || "",
    facultyId: entryFromState?.faculty?.facultyId    || "",
    day:       entryFromState?.day                   || "",
    startTime: parseTimeSlot(entryFromState?.timeSlot).startTime,
    endTime:   parseTimeSlot(entryFromState?.timeSlot).endTime,
    room:      entryFromState?.room                  || "",
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // ── FETCH ENTRY FROM API IF STATE IS LOST (page refresh) ──────────────
  useEffect(() => {
    if (!entryFromState && entryId) {
      api.get(`admin/timetable/${entryId}`).then((res) => {
        const e = res.data.data;
        setEntry(e);
        const { startTime, endTime } = parseTimeSlot(e.timeSlot);
        setForm({
          classId:   e.classMaster?.classId  || "",
          subjectId: e.subject?.subjectId    || "",
          facultyId: e.faculty?.facultyId    || "",
          day:       e.day                   || "",
          startTime,
          endTime,
          room:      e.room                  || "",
        });
      }).catch(() => {
        alert("Failed to load timetable entry");
        navigate("/admin/timetablemanagement");
      }).finally(() => setPageLoading(false));
    }
  }, [entryId]);

  // ── LOAD CLASSES + FACULTIES ───────────────────────────────────────────
  useEffect(() => {
    Promise.all([
      api.get("admin/classes"),
      api.get("admin/faculties"),
    ]).then(([classRes, facRes]) => {
      setClasses(classRes.data.data   || []);
      setFaculties(facRes.data.data   || []);
    });
  }, []);

  // ── LOAD SUBJECTS WHEN classId CHANGES ────────────────────────────────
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
      ...prev,
      [key]: value,
      ...(key === "classId" && { subjectId: "" }),
    }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.classId)     e.classId   = "Class is required";
    if (!form.subjectId)   e.subjectId = "Subject is required";
    if (!form.facultyId)   e.facultyId = "Faculty is required";
    if (!form.day)         e.day       = "Day is required";
    if (!form.startTime)   e.startTime = "Start time is required";
    if (!form.endTime)     e.endTime   = "End time is required";
    if (!form.room?.trim()) e.room     = "Room is required";

    if (form.startTime && form.endTime) {
      const start = toMinutes(form.startTime);
      const end   = toMinutes(form.endTime);
      if (start >= end)          e.endTime = "End time must be after start time";
      else if (end - start < 30) e.endTime = "Session must be at least 30 minutes";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleUpdate = async () => {
    if (!validate()) return;
    try {
      setSaving(true);
      const timetableId = entry?.timetableId || entryId;
      const res = await api.put(`admin/timetable/${timetableId}`, {
        classId:   Number(form.classId),
        subjectId: Number(form.subjectId),
        facultyId: Number(form.facultyId),
        day:       form.day,
        timeSlot:  `${form.startTime} - ${form.endTime}`,
        room:      form.room,
      });
      if (res.data.status === "SUCCESS") {
        navigate("/admin/timetablemanagement");
      } else {
        alert(res.data.message || "Failed to update");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update timetable");
    } finally {
      setSaving(false);
    }
  };

  const selectedClass = classes.find((c) => String(c.classId) === String(form.classId));

  if (pageLoading) {
    return <div className="p-6 text-gray-400">Loading...</div>;
  }

  if (!entry && !entryId) {
    return (
      <div className="p-6 text-red-500">
        No timetable entry found.{" "}
        <button onClick={() => navigate("/admin/timetablemanagement")} className="underline">
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="bg-white rounded-xl border shadow-sm p-6 space-y-6 max-w-5xl">

        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Edit Timetable Entry</h1>
          <p className="text-sm text-blue-600">Update the schedule for the selected session.</p>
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
              {faculties.map((f) => (
                // ── BUG FIX: was f.fullName, model has facultyName ─────────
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

        {selectedClass && (
          <div className="text-xs text-gray-400 bg-gray-50 rounded-lg p-3 border">
            Editing: <span className="font-medium text-gray-600">
              {selectedClass.course?.courseName} — Sem {selectedClass.semester} — Sec {selectedClass.section}
            </span>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button onClick={() => navigate("/admin/timetablemanagement")} className="btn-secondary">Cancel</button>
          <button onClick={handleUpdate} disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? "Updating..." : "Update Timetable"}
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