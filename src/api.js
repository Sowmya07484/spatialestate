import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api',
  timeout: 15000,
})

export async function getProperties() {
  const { data } = await api.get('/properties/')
  return Array.isArray(data) ? data : (data?.results || [])
}

export async function spatialSearch(query) {
  const { data } = await api.get('/properties/search/', { params: query })
  return data
}

export function apiError(error) {
  return error?.response?.data?.error || error?.message || 'Unable to connect to the SpatialEstate API.'
}



