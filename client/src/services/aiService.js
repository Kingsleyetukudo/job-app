import api from './api';

export const aiService = {
  tailorResume: async (payload) => {
    const response = await api.post('/ai/tailor', payload);
    return response.data.data;
  }
};
