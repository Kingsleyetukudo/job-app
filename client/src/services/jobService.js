import api from './api';

export const jobService = {
  list: async (params = {}) => {
    const response = await api.get('/jobs', { params });
    return {
      items: response.data.data || [],
      meta: response.data.meta || null,
      message: response.data.message
    };
  },
  create: async (payload) => {
    const response = await api.post('/jobs', payload);
    return response.data.data;
  },
  update: async (id, payload) => {
    const response = await api.put(`/jobs/${id}`, payload);
    return response.data.data;
  },
  remove: async (id) => {
    const response = await api.delete(`/jobs/${id}`);
    return response.data.data;
  },
  generatePackage: async (id) => {
    const response = await api.post(`/jobs/${id}/generate-package`);
    return response.data.data;
  },
  ingest: async (payload) => {
    const response = await api.post('/jobs/ingest', payload);
    return response.data.data;
  },
  downloadPackage: async (id, type = 'resume', format = 'pdf') => {
    return api.get(`/jobs/${id}/download`, {
      params: { type, format },
      responseType: 'blob'
    });
  },
  submit: async (id, payload) => {
    const response = await api.post(`/jobs/${id}/submit`, payload);
    return response.data.data;
  }
};
