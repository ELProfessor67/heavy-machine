import api from './api'

export const reportService = {
  async getSummary(params = {}) {
    const response = await api.get('/reports/summary', { params })
    return response.data
  },

  async getOwnerSummary(params = {}) {
    const response = await api.get('/reports/owner-summary', { params })
    return response.data
  },

  async getRevenueReport(params = {}) {
    const response = await api.get('/reports/revenue', { params })
    return response.data
  },

  async getMachineryReport() {
    const response = await api.get('/reports/machinery')
    return response.data
  },
}