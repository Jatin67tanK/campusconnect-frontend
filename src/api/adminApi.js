import api from "./axiosConfig";

// DEPARTMENT APIs
export const getDepartments = () => api.get("/admin/departments");
export const createDepartment = (data) => api.post("/admin/department", data);
export const updateDepartment = (id, data) => api.put(`/admin/department/${id}`, data);
export const deleteDepartment = (id) => api.delete(`/admin/department/${id}`);

// COURSE APIs
export const getCourses = () => api.get("/admin/courses");
export const getCoursesByDepartment = (deptId) => api.get(`/admin/courses/by-department/${deptId}`);
export const createCourse = (data) => api.post("/admin/course", data);
// Change this in your api/adminApi.js file
export const updateCourse = (data) => api.put(`/admin/course/`, data);
export const deleteCourse = (id) => api.delete(`/admin/course/${id}`);

// CLASS APIs
export const getClasses = () => api.get("/admin/classes");
export const getClassesByCourse = (courseId) => api.get(`/admin/classes/by-course/${courseId}`);
export const createClass = (data) => api.post("/admin/class", data);
export const updateClass = (id, data) => api.put(`/admin/class/${id}`, data);
export const deleteClass = (id) => api.delete(`/admin/class/${id}`);

// SUBJECT APIs
export const getSubjects = () => api.get("/admin/subjects");
export const getSubjectsByClass = (classId) => api.get(`/admin/subjects/by-class/${classId}`);
export const getSubjectsByCourse = (courseId) => api.get(`/admin/subjects/by-course/${courseId}`);
export const createSubject = (data) => api.post("/admin/subject", data);
export const updateSubject = (id, data) => api.put(`/admin/subject/${id}`, data);
export const deleteSubject = (id) => api.delete(`/admin/subject/${id}`);
export const toggleSubjectStatus = (id) => api.put(`/admin/subject/${id}/toggle-status`);
export const assignFaculty = (subjectId, facultyId) => 
  api.put(`/admin/subject/${subjectId}/assign-faculty/${facultyId}`);
export const unassignFaculty = (subjectId) => 
  api.delete(`/admin/subject/${subjectId}/unassign-faculty`);
export const getAvailableFaculty = (subjectId) => 
  api.get(`/admin/subject/${subjectId}/available-faculty`);

// FACULTY APIs
export const getFaculties = () => api.get("/admin/faculties");

// HOD APIs
export const getHods = () => api.get("/admin/hods");