import api from './axios'

export const register = (user) => api.post('/auth/register/', user)
export const login = (credentials) => api.post('/auth/login/', credentials)
export const logout = () => api.post('/auth/logout/')
export const getCurrentUser = () => api.get('/auth/me/')
