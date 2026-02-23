import api from './api';

export const applicationService = {
  list: async (params = {}) => {
    const response = await api.get('/applications', { params });
    return {
      items: response.data.data || [],
      meta: response.data.meta || null,
      message: response.data.message
    };
  },
  create: async (payload) => {
    const response = await api.post('/applications', payload);
    return response.data.data;
  },
  update: async (id, payload) => {
    const response = await api.put(`/applications/${id}`, payload);
    return response.data.data;
  },
  remove: async (id) => {
    const response = await api.delete(`/applications/${id}`);
    return response.data;
  }
};
