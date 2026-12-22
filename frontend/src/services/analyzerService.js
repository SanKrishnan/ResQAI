import api from './api'

export const getSummary      = ()       => api.get('/api/emergency-analyzer/summary')
export const getEvent        = (id)     => api.get(`/api/emergency-analyzer/events/${id}`)
export const getPrioritized  = (limit = 10) => api.get('/api/emergency-analyzer/prioritized', { params: { limit } })
export const getMapLocations = () =>
  api.get('/api/emergency-analyzer/map-locations')