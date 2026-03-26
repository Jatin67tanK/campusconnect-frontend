import axios from "../api/axiosConfig";

// ─── All endpoints use /api/internal-marks/hod/* ─────────────────────────────
// HOD role is blocked from /api/admin/** — use the correct HOD endpoints

const BASE = "/api/internal-marks/hod";

export const hodInternalMarksService = {

  // GET all submissions (pending + approved + returned) for HOD review
  getAllSubmissions: async () => {
    const { data } = await axios.get(`${BASE}/all-submissions`);
    return data; // ResponseDTO { status, message, data: [...] }
  },

  // GET submission detail with student marks
  getSubmissionDetails: async (submissionId) => {
    const { data } = await axios.get(`${BASE}/submission/${submissionId}`);
    return data;
  },

  // POST approve
  approveSubmission: async (submissionId) => {
    const { data } = await axios.post(`${BASE}/approve/${submissionId}`);
    return data;
  },

  // POST return with note
  returnSubmission: async (submissionId, note) => {
    const { data } = await axios.post(`${BASE}/return/${submissionId}`, { note });
    return data;
  },

  // GET HOD profile — returns logged-in HOD's name/department
  getHODProfile: async () => {
    try {
      const { data } = await axios.get(`${BASE}/profile`);
      return data;
    } catch {
      // Non-critical — return a fallback so the page still loads
      return { success: false, data: null };
    }
  },
};