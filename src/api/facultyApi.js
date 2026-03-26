import api from "./axiosConfig";

// ══════════════════════════════════════════════════════════════════════
// FACULTY PROFILE
// ══════════════════════════════════════════════════════════════════════

export const getFacultyProfile = async () => {
  const response = await api.get("/faculty/profile");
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

// facultyApi.js — ensure ALL these are exported

export const getFacultySubjects = async () => { 
  const response = await api.get("/faculty/subjects");
  return response.data;
};

export const getMyAssignments = async () => {
  const response = await api.get("/faculty/assignments/my");
  return response.data;
};

export const createAssignment = async (formData) => {
  const response = await api.post("/faculty/assignments", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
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
// INTERNAL MARKS
// ══════════════════════════════════════════════════════════════════════

export const getFacultySubmissions = async () => {
  const response = await api.get("/api/internal-marks/faculty/submissions");
  return response.data;
};

export const saveDraftMarks = async (data) => {
  const response = await api.post("/api/internal-marks/faculty/save-draft", data);
  return response.data;
};

export const submitMarks = async (data) => {
  const response = await api.post("/api/internal-marks/faculty/submit", data);
  return response.data;
};

// ══════════════════════════════════════════════════════════════════════
// TIMETABLE (For Faculty View)
// ══════════════════════════════════════════════════════════════════════

export const getFacultyTimetable = async () => {
  const response = await api.get("/faculty/timetable");
  return response.data;
};

export const getTodaySubjects = async () => {
  const response = await api.get("/faculty/attendance/today-subjects");
  return response.data;
};

 export const getAttendanceHistory = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.subjectId) params.append("subjectId", filters.subjectId);
  if (filters.from)      params.append("from", filters.from);
  if (filters.to)        params.append("to", filters.to);
  if (filters.status)    params.append("status", filters.status);
  const response = await api.get(`/faculty/attendance/history?${params.toString()}`);
  return response.data;
};



export const getDailySummary = async (subjectId, date) => {
  const params = new URLSearchParams({ subjectId });
  if (date) params.append("date", date);
  const response = await api.get(`/faculty/attendance/daily-summary?${params}`);
  return response.data;
};
 
export const getLowAttendance = async (subjectId, threshold = 75) => {
  const params = new URLSearchParams({ threshold });
  if (subjectId) params.append("subjectId", subjectId);
  const response = await api.get(`/faculty/attendance/low-attendance?${params}`);
  return response.data;
};
 
export const getStudentMonthly = async (studentId, subjectId, month) => {
  const response = await api.get(
    `/faculty/attendance/student-monthly?studentId=${studentId}&subjectId=${subjectId}&month=${month}`
  );
  return response.data;
};


 // facultyApi.js — ensure ALL these are exported
