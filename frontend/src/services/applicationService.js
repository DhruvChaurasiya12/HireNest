import api from "./api";

const applicationService = {
  applyForJob: async (jobId, data = {}) => {
    const response = await api.post(`/applications/jobs/${jobId}/apply`, data);
    return response.data;
  },

  getMyApplications: async () => {
    const response = await api.get("/applications/my-applications");
    return response.data;
  },

  getJobApplications: async (jobId) => {
    const response = await api.get(`/applications/jobs/${jobId}`);
    return response.data;
  },

  // Recruiter: update applicant status
  updateApplicationStatus: async (applicationId, status) => {
    const response = await api.patch(`/applications/${applicationId}/status`, {
      status,
    });
    return response.data;
  },

  // Recruiter: invite shortlisted applicant
  inviteForInterview: async (applicationId, message) => {
    const response = await api.post(
      `/interviews/applications/${applicationId}/invite`,
      { message },
    );
    return response.data;
  },
};

export default applicationService;
