import api from './api'

export const driverService = {
  async getNearby(city) {
    const params = city ? `?city=${encodeURIComponent(city)}` : ''
    const response = await api.get(`/drivers/nearby${params}`)
    return response.data
  },

  async getAll(filters = {}) {
    const params = new URLSearchParams(filters).toString()
    const response = await api.get(`/drivers?${params}`)
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/drivers/${id}`)
    return response.data
  },

  async updateAvailability(isAvailable) {
    const response = await api.put('/drivers/availability', { isAvailable })
    return response.data
  },
}
