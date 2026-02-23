import api from './api';

export const resumeService = {
  list: async (params = {}) => {
    const response = await api.get('/resumes', { params });
    return {
      items: response.data.data || [],
      meta: response.data.meta || null,
      message: response.data.message
    };
  },
  create: async (payload) => {
    const response = await api.post('/resumes', payload);
    return response.data.data;
  },
  update: async (id, payload) => {
    const response = await api.put(`/resumes/${id}`, payload);
    return response.data.data;
  },
  remove: async (id) => {
    const response = await api.delete(`/resumes/${id}`);
    return response.data;
  }
};
