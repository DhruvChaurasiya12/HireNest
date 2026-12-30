import api from "./api";

const companyService = {
  getCompanies: async () => {
    const response = await api.get("/users/companies");
    return response.data;
  },

  addCompany: async (data) => {
    const response = await api.post("/users/companies", data);
    return response.data;
  },

  updateCompany: async (companyId, data) => {
    const response = await api.put(`/users/companies/${companyId}`, data);
    return response.data;
  },

  deleteCompany: async (companyId) => {
    const response = await api.delete(`/users/companies/${companyId}`);
    return response.data;
  },

  uploadLogo: async (companyId, file) => {
    const formData = new FormData();
    formData.append("image", file);

    const response = await api.post(
      `/users/companies/${companyId}/logo`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return response.data;
  },
};

export default companyService;
