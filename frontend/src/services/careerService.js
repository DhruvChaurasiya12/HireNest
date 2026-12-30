import api from "./api";

const careerService = {
  getRecommendations: async (interests = []) => {
    const response = await api.post("/users/career/recommendations", {
      interests,
    });

    return response.data;
  },
};

export default careerService;
