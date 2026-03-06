import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const existingEntry = {
  course: "BCA",
  semester: "VI",
  section: "A",
  subject: "Python",
  faculty: "Dr. Smith",
  day: "Monday",
  startTime: "09:00",
  endTime: "10:00",
  classroom: "Lab 1",
};

const courses = ["B.Tech CS", "BCA", "MBA", "B.Com"];
const semesters = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const sections = ["A", "B", "C"];
const subjects = ["Python", "Data Structures", "Algorithms", "DBMS"];
const facultyMembers = ["Dr. Smith", "Prof. Raj Mehta", "Dr. Neha Patel"];
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function EditTimeTable() {
  const navigate = useNavigate();

  const [form, setForm] = useState(existingEntry);
  const [errors, setErrors] = useState({});

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));

    /* ✅ Clear error on change */
    setErrors(prev => ({ ...prev, [key]: "" }));
  };

  /* ✅ Convert HH:mm → minutes */
  const toMinutes = (time) => {
    if (!time) return 0;
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };

  /* ✅ STRICT VALIDATION */
  const validate = () => {
    const newErrors = {};

    /* REQUIRED FIELDS */
    if (!form.course.trim()) newErrors.course = "Course is required";
    if (!form.semester.trim()) newErrors.semester = "Semester is required";
    if (!form.section.trim()) newErrors.section = "Section is required";
    if (!form.subject.trim()) newErrors.subject = "Subject is required";
    if (!form.faculty.trim()) newErrors.faculty = "Faculty is required";
    if (!form.day.trim()) newErrors.day = "Day is required";
    if (!form.startTime) newErrors.startTime = "Start time required";
    if (!form.endTime) newErrors.endTime = "End time required";
    if (!form.classroom.trim()) newErrors.classroom = "Classroom required";

    /* TIME LOGIC */
    if (form.startTime && form.endTime) {
      const start = toMinutes(form.startTime);
      const end = toMinutes(form.endTime);

      if (start >= end) {
        newErrors.endTime = "End time must be after start time";
      } 
      else if (end - start < 30) {
        newErrors.endTime = "Session must be at least 30 minutes";
      }
    }

    /* CLASSROOM SANITY */
    if (form.classroom && form.classroom.trim().length < 3) {
      newErrors.classroom = "Enter valid classroom";
    }

    /* SAFETY VALIDATION */
    if (form.subject && !subjects.includes(form.subject)) {
      newErrors.subject = "Invalid subject";
    }

    if (form.faculty && !facultyMembers.includes(form.faculty)) {
      newErrors.faculty = "Invalid faculty";
    }

    setErrors(newErrors);

    /* ✅ TRUE ONLY WHEN NO ERRORS */
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdate = () => {
    const isValid = validate();

    /* ✅ HARD BLOCK REDIRECT */
    if (!isValid) {
      console.log("Validation Failed");
      return;
    }

    console.log("Updated Entry:", form);

    navigate("/admin/timetablemanagement");
  };

  return (
    <div className="bg-gray-50 min-h-screen p-6">

      <div className="bg-white rounded-xl border shadow-sm p-6 space-y-6 max-w-5xl">

        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Edit Timetable Entry
          </h1>
          <p className="text-sm text-blue-600">
            Update the schedule for the selected academic session.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-5">

          <Field label="Course" error={errors.course}>
            <select className="input" value={form.course} onChange={e => handleChange("course", e.target.value)}>
              {courses.map(c => <option key={c}>{c}</option>)}
            </select>
          </Field>

          <Field label="Semester" error={errors.semester}>
            <select className="input" value={form.semester} onChange={e => handleChange("semester", e.target.value)}>
              {semesters.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Section" error={errors.section}>
            <select className="input" value={form.section} onChange={e => handleChange("section", e.target.value)}>
              {sections.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Subject" error={errors.subject}>
            <select className="input" value={form.subject} onChange={e => handleChange("subject", e.target.value)}>
              {subjects.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Faculty" error={errors.faculty}>
            <select className="input" value={form.faculty} onChange={e => handleChange("faculty", e.target.value)}>
              {facultyMembers.map(f => <option key={f}>{f}</option>)}
            </select>
          </Field>

          <Field label="Day" error={errors.day}>
            <select className="input" value={form.day} onChange={e => handleChange("day", e.target.value)}>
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

        <Field label="Classroom" error={errors.classroom}>
          <input
            type="text"
            className="input"
            value={form.classroom}
            onChange={e => handleChange("classroom", e.target.value)}
          />
        </Field>

        <div className="flex justify-end gap-3 pt-4 border-t">

          <button
            onClick={() => navigate("/admin/timetablemanagement")}
            className="btn-secondary"
          >
            Cancel
          </button>

          <button
            onClick={handleUpdate}
            className="btn-primary"
          >
            Update Timetable
          </button>

        </div>

        <div className="text-xs text-gray-400 text-center pt-3">
          LAST UPDATED BY ADMIN • Oct 24, 2023 • 02:45 PM
        </div>

      </div>
    </div>
  );
}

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