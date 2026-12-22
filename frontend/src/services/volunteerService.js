import api from './api'

// Volunteers
export const getAll              = ()                        => api.get('/api/volunteers/')
export const getById             = (id)                     => api.get(`/api/volunteers/${id}`)
export const register            = (data)                   => api.post('/api/volunteers/', data)
export const updateAvailability  = (id, data)               => api.patch(`/api/volunteers/${id}/availability`, data)
export const findMatching        = (requestId, params)      => api.get(`/api/volunteers/match/${requestId}`, { params })

// Assignments
export const getAssignments      = ()                       => api.get('/api/volunteers/assignments/')
export const createAssignment    = (data)                   => api.post('/api/volunteers/assignments/', data)
export const updateAssignmentStatus = (id, data)            => api.patch(`/api/volunteers/assignments/${id}/status`, data)
