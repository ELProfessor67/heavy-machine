import api from './api'

export const userService = {
  async getAll(params = {}) {
    const response = await api.get('/users', { params })
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/users/${id}`)
    return response.data
  },

  async update(id, data) {
    const response = await api.put(`/users/${id}`, data)
    return response.data
  },

  async toggleStatus(id) {
    const response = await api.patch(`/users/${id}/toggle-status`)
    return response.data
  },

  async getStats() {
    const response = await api.get('/users/stats')
    return response.data
  },
}