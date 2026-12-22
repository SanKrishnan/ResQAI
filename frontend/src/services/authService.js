import api from './api'

/** POST /api/auth/register */
export const register = (data) => api.post('/api/auth/register', data)

/** POST /api/auth/login → { access_token, token_type, expires_in } */
export const login = (data) => api.post('/api/auth/login', data)

/** GET /api/auth/me */
export const getMe = () => api.get('/api/auth/me')
