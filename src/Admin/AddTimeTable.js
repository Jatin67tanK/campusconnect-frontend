import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const courses = ["B.Tech CS", "BCA", "MBA", "B.Com"];
const semesters = ["1st", "2nd", "3rd", "4th", "5th", "6th", "8th"];
const sections = ["A", "B", "C"];
const subjects = [
  "Data Structures",
  "Algorithms",
  "AI & ML",
  "DBMS",
  "Operating Systems",
  "Cloud Computing",
  "Taxation",
];
const facultyMembers = [
  "Dr. Sarah Jenkins",
  "Prof. Michael Chen",
  "Dr. Robert Downey",
  "Prof. Raj Mehta",
  "Dr. Neha Patel",
  "Dr. Alan Turing",
];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function AddTimeTable() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    course: "",
    semester: "",
    section: "",
    subject: "",
    faculty: "",
    day: "",
    startTime: "",
    endTime: "",
    classroom: "",
  });

  const [errors, setErrors] = useState({});

  /* ✅ INPUT HANDLER */
  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: "" }));
  };

  /* ✅ VALIDATION ENGINE */
  const validate = () => {
    const newErrors = {};

    if (!form.course) newErrors.course = "Course is required";
    if (!form.semester) newErrors.semester = "Semester is required";
    if (!form.section) newErrors.section = "Section is required";
    if (!form.subject) newErrors.subject = "Subject is required";
    if (!form.faculty) newErrors.faculty = "Faculty is required";
    if (!form.day) newErrors.day = "Day is required";
    if (!form.startTime) newErrors.startTime = "Start time required";
    if (!form.endTime) newErrors.endTime = "End time required";
    if (!form.classroom) newErrors.classroom = "Classroom required";

    if (form.startTime && form.endTime) {
      if (form.startTime >= form.endTime) {
        newErrors.endTime = "End time must be after start time";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /* ✅ SAVE HANDLER */
  const handleSave = () => {
    if (!validate()) return;

    console.log("Saved Entry:", form);

    navigate("/admin/timetablemanagement");
  };

  return (
    <div className="bg-gray-50 min-h-screen p-6">

      <div className="bg-white rounded-xl border shadow-sm p-6 space-y-6 max-w-5xl">

        {/* HEADER */}
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Add Timetable Entry
          </h1>
          <p className="text-sm text-blue-600">
            Configure a new session for the academic calendar schedule.
          </p>
        </div>

        {/* FORM GRID */}
        <div className="grid grid-cols-2 gap-5">

          <Field label="Course" error={errors.course}>
            <select className="input" value={form.course} onChange={e => handleChange("course", e.target.value)}>
              <option value="">Select Course</option>
              {courses.map(c => <option key={c}>{c}</option>)}
            </select>
          </Field>

          <Field label="Semester" error={errors.semester}>
            <select className="input" value={form.semester} onChange={e => handleChange("semester", e.target.value)}>
              <option value="">Select Semester</option>
              {semesters.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Section" error={errors.section}>
            <select className="input" value={form.section} onChange={e => handleChange("section", e.target.value)}>
              <option value="">Select Section</option>
              {sections.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Subject" error={errors.subject}>
            <select className="input" value={form.subject} onChange={e => handleChange("subject", e.target.value)}>
              <option value="">Select Subject</option>
              {subjects.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Faculty" error={errors.faculty}>
            <select className="input" value={form.faculty} onChange={e => handleChange("faculty", e.target.value)}>
              <option value="">Select Faculty Member</option>
              {facultyMembers.map(f => <option key={f}>{f}</option>)}
            </select>
          </Field>

          <Field label="Day" error={errors.day}>
            <select className="input" value={form.day} onChange={e => handleChange("day", e.target.value)}>
              <option value="">Select Day</option>
              {days.map(d => <option key={d}>{d}</option>)}
            </select>
          </Field>

          <Field label="Start Time" error={errors.startTime}>
            <input type="time" className="input" value={form.startTime} onChange={e => handleChange("startTime", e.target.value)} />
          </Field>

          <Field label="End Time" error={errors.endTime}>
            <input type="time" className="input" value={form.endTime} onChange={e => handleChange("endTime", e.target.value)} />
          </Field>

        </div>

        {/* CLASSROOM */}
        <Field label="Classroom" error={errors.classroom}>
          <input
            type="text"
            placeholder="eg. Block A, Room 302"
            className="input"
            value={form.classroom}
            onChange={e => handleChange("classroom", e.target.value)}
          />
        </Field>

        {/* ACTION BUTTONS */}
        <div className="flex justify-end gap-3 pt-4 border-t">

          <button
            onClick={() => navigate("/admin/timetablemanagement")}
            className="btn-secondary"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="btn-primary"
          >
            💾 Save Timetable
          </button>

        </div>
      </div>
    </div>
  );
}

/* ✅ REUSABLE FIELD COMPONENT */
function Field({ label, children, error }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-gray-700">
        {label} *
      </label>
      {children}
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}