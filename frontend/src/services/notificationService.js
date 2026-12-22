import api from './api'

export const getAll          = ()     => api.get('/api/notifications')
export const getUnread       = ()     => api.get('/api/notifications/unread')
export const markRead        = (id)   => api.patch(`/api/notifications/${id}/read`)
export const getPreferences  = ()     => api.get('/api/notifications/preferences')
export const updatePreferences = (d)  => api.put('/api/notifications/preferences', d)
