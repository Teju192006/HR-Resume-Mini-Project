import axios from 'axios'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname
      // Only logout and redirect if not already on login/auth pages
      if (!currentPath.includes('/login') && !currentPath.includes('/register') && !currentPath.includes('/forgot-password')) {
        useAuthStore.getState().logout()
        window.location.href = '/login'
        toast.error('Session expired. Please login again.')
      }
    } else if (error.response?.data?.error?.message) {
      toast.error(error.response.data.error.message)
    } else if (error.code !== 'ERR_NETWORK') {
      // Don't show error for network errors (backend not running)
      toast.error('An error occurred. Please try again.')
    }
    return Promise.reject(error)
  }
)

export default api
