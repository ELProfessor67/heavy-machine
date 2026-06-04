import api from './api'

export const machineryService = {
  async getAll(filters = {}) {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        params.append(key, val)
      }
    })
    const response = await api.get(`/machinery?${params.toString()}`)
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/machinery/${id}`)
    return response.data
  },

  async create(data) {
    const response = await api.post('/machinery', data)
    return response.data
  },

  async update(id, data) {
    const response = await api.put(`/machinery/${id}`, data)
    return response.data
  },

  async delete(id) {
    const response = await api.delete(`/machinery/${id}`)
    return response.data
  },

  async getCategories() {
    const response = await api.get('/machinery/categories')
    return response.data
  },

  async getStats() {
    const response = await api.get('/machinery/stats')
    return response.data
  },
}