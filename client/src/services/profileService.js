import api from './api';

export const profileService = {
  get: async () => {
    const response = await api.get('/profile');
    return response.data.data;
  },
  update: async (payload) => {
    const response = await api.put('/profile', payload);
    return response.data.data;
  },
  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    const response = await api.post('/profile/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.data;
  },
  downloadResume: async () => {
    return api.get('/profile/resume', { responseType: 'blob' });
  }
};
