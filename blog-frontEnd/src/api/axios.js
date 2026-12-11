import axios from 'axios'

// Use /api through Vite's development proxy locally. Production deployments
// should set VITE_API_BASE_URL to the separately hosted Django API URL.
const baseURL = import.meta.env.VITE_API_BASE_URL || (
  import.meta.env.PROD
    ? 'https://rabs-blog-api.onrender.com/api'
    : '/api'
)

const api = axios.create({
  baseURL: baseURL.replace(/\/$/, ''),
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fieldnotes_token')
  if (token) config.headers.Authorization = `Token ${token}`
  return config
})

export function getApiError(error) {
  const data = error?.response?.data
  if (!data) return 'The server could not be reached. Please try again.'
  if (typeof data.detail === 'string') return data.detail
  if (typeof data === 'string') return data
  return Object.entries(data)
    .map(([field, messages]) => `${field === 'non_field_errors' ? '' : `${field}: `}${Array.isArray(messages) ? messages.join(' ') : messages}`)
    .join(' ')
}

export default api
