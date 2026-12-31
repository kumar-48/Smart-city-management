import api from './axiosClient';

export const authApi = {
  login: (data) => api.post('/api/auth/login', data).then((r) => r.data),
  register: (data) => api.post('/api/auth/register', data).then((r) => r.data),
  me: () => api.get('/api/auth/me').then((r) => r.data),
};

export const citizenApi = {
  getAll: (params) => api.get('/api/citizens', { params }).then((r) => r.data),
  getById: (id) => api.get(`/api/citizens/${id}`).then((r) => r.data),
  update: (id, data) => api.put(`/api/citizens/${id}`, data).then((r) => r.data),
};

export const departmentApi = {
  getAll: () => api.get('/api/departments').then((r) => r.data),
  getById: (id) => api.get(`/api/departments/${id}`).then((r) => r.data),
  create: (data) => api.post('/api/departments', data).then((r) => r.data),
  update: (id, data) => api.put(`/api/departments/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/api/departments/${id}`),
};

export const officerApi = {
  getAll: (params) => api.get('/api/officers', { params }).then((r) => r.data),
  getById: (id) => api.get(`/api/officers/${id}`).then((r) => r.data),
  create: (data) => api.post('/api/officers', data).then((r) => r.data),
  update: (id, data) => api.put(`/api/officers/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/api/officers/${id}`),
};

export const complaintApi = {
  getAll: (params) => api.get('/api/complaints', { params }).then((r) => r.data),
  getMy: (params) => api.get('/api/complaints/my', { params }).then((r) => r.data),
  getMyStats: () => api.get('/api/complaints/my/stats').then((r) => r.data),
  getById: (id) => api.get(`/api/complaints/${id}`).then((r) => r.data),
  track: (trackingId) => api.get(`/api/complaints/track/${encodeURIComponent(trackingId)}`).then((r) => r.data),
  create: (data) => api.post('/api/complaints', data).then((r) => r.data),
  updateStatus: (id, data) => api.put(`/api/complaints/${id}/status`, data).then((r) => r.data),
  remove: (id) => api.delete(`/api/complaints/${id}`),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api
      .post('/api/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
};

export const serviceRequestApi = {
  getAll: (params) => api.get('/api/service-requests', { params }).then((r) => r.data),
  create: (data) => api.post('/api/service-requests', data).then((r) => r.data),
  updateStatus: (id, data) => api.put(`/api/service-requests/${id}/status`, data).then((r) => r.data),
};

export const announcementApi = {
  getAll: (params) => api.get('/api/announcements', { params }).then((r) => r.data),
  create: (data) => api.post('/api/announcements', data).then((r) => r.data),
  update: (id, data) => api.put(`/api/announcements/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/api/announcements/${id}`),
};

export const feedbackApi = {
  getAll: (params) => api.get('/api/feedback', { params }).then((r) => r.data),
  create: (data) => api.post('/api/feedback', data).then((r) => r.data),
};

export const analyticsApi = {
  getDashboard: () => api.get('/api/analytics/dashboard').then((r) => r.data),
  getComplaints: () => api.get('/api/analytics/complaints').then((r) => r.data),
  getDepartments: () => api.get('/api/analytics/departments').then((r) => r.data),
};
