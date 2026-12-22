
import api from './api'

// ==========================================
// LIVE RESOURCE ALLOCATION APIs
// ==========================================

// Create a resource allocation
export const allocate = (data) =>
  api.post('/api/resource-allocations/', data)

// Get all resource allocations
export const getAll = () =>
  api.get('/api/resource-allocations/')

// Get allocations for a particular emergency request
export const getByRequest = (requestId) =>
  api.get(`/api/resource-allocations/request/${requestId}`)


// ==========================================
// DISASTER RESOURCE ANALYTICS APIs
// ==========================================

// Get overall resource demand summary
export const getAnalyticsSummary = () =>
  api.get('/api/resource-allocations/analytics/summary')

// Get warehouse-wise resource demand
export const getWarehouseAnalytics = () =>
  api.get('/api/resource-allocations/analytics/warehouses')

// Get disaster event analytics
export const getEventAnalytics = (params = {}) =>
  api.get('/api/resource-allocations/analytics/events', {
    params,
  })
