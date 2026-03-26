const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const getAuthHeaders = () => ({
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json'
});

const handleResponse = async (response) => {
  if (response.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  const result = await response.json();
  
  if (!result.success) {
    throw new Error(result.message || 'Operation failed');
  }
  
  return result.data;
};

export const studentAPI = {
  getInternalMarks: () => 
    fetch(`${API_BASE_URL}/student/internal-marks`, { headers: getAuthHeaders() })
      .then(handleResponse),
  
  submitGrievance: (data) => 
    fetch(`${API_BASE_URL}/student/marks-grievance`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),
  
  getTimetable: () => 
    fetch(`${API_BASE_URL}/student/timetable`, { headers: getAuthHeaders() })
      .then(handleResponse),
  
  getAttendance: () => 
    fetch(`${API_BASE_URL}/student/attendance`, { headers: getAuthHeaders() })
      .then(handleResponse),
  
  getFees: () => 
    fetch(`${API_BASE_URL}/student/fees`, { headers: getAuthHeaders() })
      .then(handleResponse)
};

export const facultyAPI = {
  getSubmissions: () => 
    fetch(`${API_BASE_URL}/api/internal-marks/faculty/submissions`, { headers: getAuthHeaders() })
      .then(handleResponse),
  
  saveDraft: (data) => 
    fetch(`${API_BASE_URL}/api/internal-marks/faculty/save-draft`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),
  
  submitMarks: (data) => 
    fetch(`${API_BASE_URL}/api/internal-marks/faculty/submit`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),
  
  getMySchedule: () => 
    fetch(`${API_BASE_URL}/api/timetable/faculty/my-schedule`, { headers: getAuthHeaders() })
      .then(handleResponse)
};

export const hodAPI = {
  getPendingSubmissions: () => 
    fetch(`${API_BASE_URL}/api/internal-marks/hod/pending`, { headers: getAuthHeaders() })
      .then(handleResponse),
  
  approveSubmission: (id) => 
    fetch(`${API_BASE_URL}/api/internal-marks/hod/approve/${id}`, {
      method: 'POST',
      headers: getAuthHeaders()
    }).then(handleResponse),
  
  returnSubmission: (id, note) => 
    fetch(`${API_BASE_URL}/api/internal-marks/hod/return/${id}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(note)
    }).then(handleResponse)
};

export const adminAPI = {
  getAllSubmissions: () => 
    fetch(`${API_BASE_URL}/api/internal-marks/admin/all-submissions`, { headers: getAuthHeaders() })
      .then(handleResponse),
  
  getSubmissionDetails: (id) => 
    fetch(`${API_BASE_URL}/api/internal-marks/admin/submission/${id}`, { headers: getAuthHeaders() })
      .then(handleResponse),
  
  createComponent: (data) => 
    fetch(`${API_BASE_URL}/api/internal-marks/admin/component`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),
  
  getComponents: (subjectId) => 
    fetch(`${API_BASE_URL}/api/internal-marks/admin/components/${subjectId}`, { headers: getAuthHeaders() })
      .then(handleResponse),
  
  filterTimetable: (filters) => 
    fetch(`${API_BASE_URL}/api/timetable/admin/filter`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(filters)
    }).then(handleResponse),
  
  createTimetable: (data) => 
    fetch(`${API_BASE_URL}/api/timetable/admin/create`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),
  
  updateTimetable: (id, data) => 
    fetch(`${API_BASE_URL}/api/timetable/admin/update/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }).then(handleResponse),
  
  deleteTimetable: (id) => 
    fetch(`${API_BASE_URL}/api/timetable/admin/delete/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    }).then(handleResponse)
};
