import api from './api'

export const getHistory          = ()          => api.get('/api/history')
export const getHistoryByRequest = (requestId) => api.get(`/api/history/${requestId}`)
