import axios from 'axios'

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

export const chatAPI = {
  startSession: () => apiClient.post('/chat/start'),
  
  sendMessage: (sessionId, message) => 
    apiClient.post('/chat/message', {
      sessionId,
      content: message,
      role: 'user'
    }),
  
  confirmRequest: (sessionId) =>
    apiClient.post(`/chat/${sessionId}/confirm`),
  
  getHistory: (sessionId) =>
    apiClient.get(`/chat/${sessionId}/history`),
  
  getState: (sessionId) =>
    apiClient.get(`/chat/${sessionId}/state`)
}

export const classRequestAPI = {
  getRequest: (id) =>
    apiClient.get(`/requests/${id}`),
  
  getConfirmedRequests: () =>
    apiClient.get('/requests/confirmed'),
  
  getRequestsByStatus: (status) =>
    apiClient.get(`/requests/status/${status}`),
  
  getRequestsByRegion: (region) =>
    apiClient.get(`/requests/region/${region}`),
  
  getRequestsBySubject: (subject) =>
    apiClient.get(`/requests/subject/${subject}`),
  
  updateStatus: (id, status) =>
    apiClient.put(`/requests/${id}/status`, { status }),
  
  assignTutor: (id, tutorId) =>
    apiClient.post(`/requests/${id}/assign-tutor`, { tutorId })
}

export default apiClient
