import api from './api'

// Missing persons
export const getAll            = ()         => api.get('/api/missing-persons/')
export const getById           = (id)       => api.get(`/api/missing-persons/${id}`)
export const create            = (data)     => api.post('/api/missing-persons/', data)

// Survivors
export const getSurvivors      = ()         => api.get('/api/missing-persons/survivors/')
export const createSurvivor    = (data)     => api.post('/api/missing-persons/survivors/', data)

// Matching
export const findMatches       = (personId) => api.post(`/api/missing-persons/matches/${personId}`)
export const getMatches        = (personId) => api.get(`/api/missing-persons/matches/${personId}`)
export const updateMatchStatus = (matchId, data) => api.patch(`/api/missing-persons/matches/${matchId}/status`, data)
