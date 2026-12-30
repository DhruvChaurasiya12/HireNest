import api from "./api";

const interviewService = {
  // Applicant
  getMyInterviews: async () => {
    const response = await api.get("/interviews/my-interviews");
    return response.data;
  },

  submitPreferredTime: async (interviewId, preferred_at) => {
    const response = await api.patch(
      `/interviews/${interviewId}/preferred-time`,
      { preferred_at },
    );
    return response.data;
  },

  // Recruiter
  getRecruiterInterviews: async () => {
    const response = await api.get("/interviews/recruiter/my-interviews");
    return response.data;
  },

  inviteForInterview: async (applicationId, message = "") => {
    const response = await api.post(
      `/interviews/applications/${applicationId}/invite`,
      { message },
    );
    return response.data;
  },

  updateInterviewStatus: async (interviewId, status, scheduled_at = null) => {
    const response = await api.patch(`/interviews/${interviewId}/status`, {
      status,
      scheduled_at,
    });
    return response.data;
  },
};

export default interviewService;
