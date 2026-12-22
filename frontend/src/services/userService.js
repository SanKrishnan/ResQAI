import api from './api'

/** GET /api/users/profile */
export const getProfile = () => api.get('/api/users/profile')

/** PUT /api/users/profile – { full_name?, phone_number? } */
export const updateProfile = (data) => api.put('/api/users/profile', data)
