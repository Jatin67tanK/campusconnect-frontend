import api from "./axiosConfig";

// ══════════════════════════════════════════════════════════════════════
// FACULTY PROFILE
// ══════════════════════════════════════════════════════════════════════

export const getFacultyProfile = async () => {
  const response = await api.get("/faculty/profile");
  return response.data;
};

export const getFacultySubjects = async () => {
  const response = await api.get("/faculty/subjects");
  return response.data;
};

// ══════════════════════════════════════════════════════════════════════
// ATTENDANCE
// ══════════════════════════════════════════════════════════════════════

export const getStudentsForSubject = async (subjectId) => {
  const response = await api.get(`/faculty/attendance/students/${subjectId}`);
  return response.data;
};

export const markAttendance = async (data) => {
  const response = await api.post("/faculty/attendance/mark", data);
  return response.data;
};

export const getAttendanceByDate = async (subjectId, date) => {
  const params = new URLSearchParams();
  params.append("subjectId", subjectId);
  if (date) params.append("date", date);
  
  const response = await api.get(`/faculty/attendance/date?${params.toString()}`);
  return response.data;
};

export const getAllAttendanceForSubject = async (subjectId) => {
  const response = await api.get(`/faculty/attendance/subject/${subjectId}`);
  return response.data;
};

// ══════════════════════════════════════════════════════════════════════
// ASSIGNMENTS
// ══════════════════════════════════════════════════════════════════════

export const createAssignment = async (formData) => {
  const response = await api.post("/faculty/assignments", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getMyAssignments = async () => {
  const response = await api.get("/faculty/assignments/my");
  return response.data;
};

export const getAssignmentsBySubject = async (subjectId) => {
  const response = await api.get(`/faculty/assignments/subject/${subjectId}`);
  return response.data;
};

export const deleteAssignment = async (assignmentId) => {
  const response = await api.delete(`/faculty/assignments/${assignmentId}`);
  return response.data;
};

// ══════════════════════════════════════════════════════════════════════
// STUDY MATERIALS
// ══════════════════════════════════════════════════════════════════════

export const createStudyMaterial = async (formData) => {
  const response = await api.post("/faculty/study-materials", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getMyStudyMaterials = async () => {
  const response = await api.get("/faculty/study-materials/my");
  return response.data;
};

export const getStudyMaterialsBySubject = async (subjectId) => {
  const response = await api.get(`/faculty/study-materials/subject/${subjectId}`);
  return response.data;
};

export const deleteStudyMaterial = async (materialId) => {
  const response = await api.delete(`/faculty/study-materials/${materialId}`);
  return response.data;
};

// ══════════════════════════════════════════════════════════════════════
// NOTICES
// ══════════════════════════════════════════════════════════════════════

export const getAllNotices = async () => {
  const response = await api.get("/faculty/notices");
  return response.data;
};

// ══════════════════════════════════════════════════════════════════════
// TIMETABLE (For Faculty View)
// ══════════════════════════════════════════════════════════════════════

export const getFacultyTimetable = async () => {
  const response = await api.get("/faculty/timetable");
  return response.data;
};