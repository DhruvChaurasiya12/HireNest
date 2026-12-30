import api from "./api";

const jobService = {
  // Get jobs with search and filters
  getJobs: async (params = {}) => {
    const response = await api.get("/jobs", {
      params,
    });

    return response.data;
  },

  // Get individual job details
  getJobById: async (jobId) => {
    const response = await api.get(`/jobs/${jobId}`);

    return response.data;
  },

  // Recruiter: get own jobs
  getRecruiterJobs: async () => {
    const response = await api.get("/jobs/recruiter/my-jobs");

    return response.data;
  },

  // Applicant: analyze resume against a job
  analyzeJobMatch: async (jobId) => {
    const response = await api.post(`/jobs/${jobId}/ats-analysis`);

    return response.data;
  },

  // Recruiter: create job
  createJob: async (jobData) => {
    const response = await api.post("/jobs", jobData);

    return response.data;
  },

  // Recruiter: update job
  updateJob: async (jobId, jobData) => {
    const response = await api.put(`/jobs/${jobId}`, jobData);

    return response.data;
  },

  // Recruiter: activate/deactivate job
  updateJobStatus: async (jobId, status) => {
    const response = await api.patch(`/jobs/${jobId}/status`, {
      status,
    });

    return response.data;
  },

  // Recruiter: delete job
  deleteJob: async (jobId) => {
    const response = await api.delete(`/jobs/${jobId}`);

    return response.data;
  },
};

export default jobService;
