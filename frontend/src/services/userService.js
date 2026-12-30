import api from "./api";

const userService = {
  // Applicant profile
  getApplicantProfile: async () => {
    const response = await api.get("/users/applicant");
    return response.data;
  },

  updateApplicantProfile: async (data) => {
    const response = await api.put("/users/applicant", data);
    return response.data;
  },

  uploadProfileImage: async (file) => {
    const formData = new FormData();
    formData.append("image", file);

    const response = await api.post(
      "/users/applicant/profile-image",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );

    return response.data;
  },

  // Skills
  getSkills: async () => {
    const response = await api.get("/users/skills");
    return response.data;
  },

  addSkill: async (skill_name) => {
    const response = await api.post("/users/skills", { skill_name });
    return response.data;
  },

  deleteSkill: async (skillId) => {
    const response = await api.delete(`/users/skills/${skillId}`);
    return response.data;
  },

  // Resume
  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append("resume", file);

    const response = await api.post("/users/resume", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  },

  deleteResume: async () => {
    const response = await api.delete("/users/resume");
    return response.data;
  },

  parseResume: async () => {
    const response = await api.post("/users/resume/parse");
    return response.data;
  },

  autoFillProfile: async () => {
    const response = await api.post("/users/resume/autofill");
    return response.data;
  },

  getRecruiterProfile: async () => {
    const response = await api.get("/users/recruiter");
    return response.data;
  },

  updateRecruiterProfile: async (data) => {
    const response = await api.put("/users/recruiter", data);
    return response.data;
  },

  uploadRecruiterProfileImage: async (file) => {
    const formData = new FormData();
    formData.append("image", file);

    const response = await api.post(
      "/users/recruiter/profile-image",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return response.data;
  },

  getOwnResume: async (download = false) => {
    const response = await api.get("/users/resume/download", {
      params: download ? { download: "true" } : {},
      responseType: "blob",
    });

    return response.data;
  },

  getApplicantResume: async (applicantId, download = false) => {
    const response = await api.get(`/users/resume/${applicantId}/download`, {
      params: download ? { download: "true" } : {},
      responseType: "blob",
    });

    return response.data;
  },
};

export default userService;
