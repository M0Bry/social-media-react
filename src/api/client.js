import axios from 'axios'

/**
 * Base URL resolution:
 *  - dev  -> "/route-api" (Vite proxies it to the real API, same origin)
 *  - prod -> the real API origin, unless VITE_API_BASE_URL is provided.
 */
export const API_ORIGIN = 'https://route-posts.routemisr.com'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? '/route-api' : API_ORIGIN)

const api = axios.create({ baseURL: API_BASE_URL })

// Attach the saved token to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Unwrap the { success, message, data } envelope and normalise errors.
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status
    const payload = error.response?.data

    if (status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.dispatchEvent(new Event('auth:expired'))
    }

    const message =
      payload?.message ||
      (status ? `Request failed (${status})` : 'Network error — check your connection.')

    return Promise.reject(new Error(message))
  },
)

export default api
