import api from "./api";

const paymentService = {
  createOrder: async () => {
    const response = await api.post("/payments/create-order");
    return response.data;
  },

  verifyPayment: async (paymentDetails) => {
    const response = await api.post("/payments/verify", paymentDetails);
    return response.data;
  },

  getMySubscription: async () => {
    const response = await api.get("/payments/my-subscription");
    return response.data;
  },
};

export default paymentService;
