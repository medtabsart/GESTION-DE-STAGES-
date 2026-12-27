import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Accept': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, email, password, password_confirmation) => 
    api.post('/auth/reset-password', { token, email, password, password_confirmation }),
}

export const userAPI = {
  getAll: (params) => api.get('/users', { params }),
  get: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  import: (users) => api.post('/users/import', { users }),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  updateStatus: (id, actif) => api.patch(`/users/${id}/status`, { actif }),
}

export const stageAPI = {
  getAll: (params) => api.get('/stages', { params }),
  get: (id) => api.get(`/stages/${id}`),
  create: (data) => api.post('/stages', data),
  update: (id, data) => api.put(`/stages/${id}`, data),
  delete: (id) => api.delete(`/stages/${id}`),
  updateStatus: (id, statut) => api.patch(`/stages/${id}/status`, { statut }),
}

export const assignmentAPI = {
  getAll: (params) => api.get('/assignments', { params }),
  get: (id) => api.get(`/assignments/${id}`),
  create: (data) => api.post('/assignments', data),
  update: (id, data) => api.put(`/assignments/${id}`, data),
  delete: (id) => api.delete(`/assignments/${id}`),
  myInterns: () => api.get('/my-interns'),
  showIntern: (id) => api.get(`/my-interns/${id}`),
  mySupervisor: () => api.get('/my-supervisor'),
}

export const conversationAPI = {
  getAll: () => api.get('/conversations'),
  get: (id) => api.get(`/conversations/${id}`),
  create: (stagiaireId) => api.post('/conversations', { stagiaire_id: stagiaireId }),
  createAnnouncement: (data) => api.post('/announcements', data),
  getMessages: (id, params) => api.get(`/conversations/${id}/messages`, { params }),
  sendMessage: (id, data) => api.post(`/conversations/${id}/messages`, data),
  markAsRead: (id) => api.post(`/messages/${id}/read`),
}

export const documentAPI = {
  getAll: (params) => api.get('/documents', { params }),
  get: (id) => api.get(`/documents/${id}`),
  create: (data) => api.post('/documents', data),
  delete: (id) => api.delete(`/documents/${id}`),
  download: (id) => api.get(`/documents/${id}/download`, { responseType: 'blob' }),
}

export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.post(`/notifications/${id}/read`),
  markAllAsRead: () => api.post('/notifications/read-all'),
}

export const dashboardAPI = {
  get: () => api.get('/dashboard'),
  getStatistics: () => api.get('/statistics'),
}

export const pfeAPI = {
  getAll: (params) => api.get('/pfe-projects', { params }),
  get: (id) => api.get(`/pfe-projects/${id}`),
  create: (data) => api.post('/pfe-projects', data),
  update: (id, data) => api.put(`/pfe-projects/${id}`, data),
  getPhases: (projectId) => api.get(`/pfe-projects/${projectId}/phases`),
  updatePhase: (id, data) => api.put(`/pfe-phases/${id}`, data),
  updatePhaseStatus: (id, statut) => api.patch(`/pfe-phases/${id}/status`, { statut }),
  getDeliverables: (projectId) => api.get(`/pfe-projects/${projectId}/deliverables`),
  createDeliverable: (data) => api.post('/pfe-deliverables', data),
  updateDeliverable: (id, data) => api.put(`/pfe-deliverables/${id}`, data),
  replaceDeliverable: (id, data) => api.post(`/pfe-deliverables/${id}`, data),
  downloadDeliverable: (id) => api.get(`/pfe-deliverables/${id}/download`, { responseType: 'blob' }),
  deleteDeliverable: (id) => api.delete(`/pfe-deliverables/${id}`),
  reviewDeliverable: (id, data) => api.post(`/pfe-deliverables/${id}/review`, data),
}

export const profileAPI = {
  update: (data) => api.put('/profile', data),
  updatePassword: (data) => api.put('/profile/password', data),
}

export { api }
