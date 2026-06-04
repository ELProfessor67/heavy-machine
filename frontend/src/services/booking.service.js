import api from './api'

export const bookingService = {
  async getAll(params = {}) {
    const response = await api.get('/bookings', { params })
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/bookings/${id}`)
    return response.data
  },

  async create(data) {
    const response = await api.post('/bookings', data)
    return response.data
  },

  async updateStatus(id, status) {
    const response = await api.patch(`/bookings/${id}/status`, { status })
    return response.data
  },

  async cancel(id) {
    const response = await api.patch(`/bookings/${id}/cancel`)
    return response.data
  },

  async getStats() {
    const response = await api.get('/bookings/stats')
    return response.data
  },
}