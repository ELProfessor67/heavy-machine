import api from './api'

export const ownerService = {
  async getAll(params = {}) {
    const response = await api.get('/owners', { params })
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/owners/${id}`)
    return response.data
  },

  async update(id, data) {
    const response = await api.put(`/owners/${id}`, data)
    return response.data
  },

  async verify(id) {
    const response = await api.patch(`/owners/${id}/verify`)
    return response.data
  },

  async getStats() {
    const response = await api.get('/owners/stats')
    return response.data
  },
}