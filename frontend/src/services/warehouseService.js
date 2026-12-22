import api from './api'

export const getAll        = ()                       => api.get('/api/warehouses/')
export const getById       = (id)                     => api.get(`/api/warehouses/${id}`)
export const create        = (data)                   => api.post('/api/warehouses/', data)
export const getNearest    = (lat, lng)               => api.get('/api/warehouses/nearest', { params: { latitude: lat, longitude: lng } })
export const addInventory  = (warehouseId, data)      => api.post(`/api/warehouses/${warehouseId}/inventory`, data)
export const getInventory  = (warehouseId)            => api.get(`/api/warehouses/${warehouseId}/inventory`)
