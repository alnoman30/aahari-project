import axios from 'axios'
import { mockRequest } from './mock'

// When VITE_API_URL is empty the whole site runs in DEMO mode:
// every request is answered by src/api/mock.js using browser storage.
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const DEMO = !API_URL

const TOKEN_KEY = 'rms_token'
export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t) =>
  t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY)

const http = axios.create({
  baseURL: API_URL + '/api',
  headers: { Accept: 'application/json' },
})

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

async function request(method, url, data, params) {
  if (DEMO) return mockRequest(method, url, data, params || {}, getToken())
  try {
    const res = await http.request({ method, url, data, params })
    return res.data
  } catch (e) {
    const r = e.response
    const firstValidation = r?.data?.errors ? Object.values(r.data.errors)[0]?.[0] : null
    const err = new Error(
      firstValidation || r?.data?.message || 'Could not reach the server. Please try again.',
    )
    err.status = r?.status
    err.errors = r?.data?.errors
    throw err
  }
}

// Shrinks a picked image in the browser so demo storage stays small.
function fileToDataUrl(file, max = 700) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.8))
      URL.revokeObjectURL(img.src)
    }
    img.onerror = () => reject(new Error('This file is not a valid image.'))
    img.src = URL.createObjectURL(file)
  })
}

export const api = {
  get: (url, params) => request('get', url, undefined, params),
  post: (url, data) => request('post', url, data),
  put: (url, data) => request('put', url, data),
  delete: (url) => request('delete', url),
  // Returns the public URL of the uploaded image.
  async upload(file) {
    if (DEMO) return fileToDataUrl(file)
    const form = new FormData()
    form.append('image', file)
    const res = await request('post', '/admin/upload', form)
    return res.url
  },
}
