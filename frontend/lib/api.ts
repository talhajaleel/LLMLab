import axios from 'axios'
import { Experiment, ExperimentRequest, Model } from '@/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const experimentApi = {
  create: async (request: ExperimentRequest): Promise<Experiment> => {
    const response = await api.post('/api/experiments', request)
    return response.data
  },

  getAll: async (limit = 50, offset = 0): Promise<{ experiments: Experiment[]; count: number }> => {
    const response = await api.get('/api/experiments', {
      params: { limit, offset },
    })
    return response.data
  },

  getById: async (id: number): Promise<Experiment> => {
    const response = await api.get(`/api/experiments/${id}`)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/experiments/${id}`)
  },
}

export const modelsApi = {
  getAll: async (): Promise<Model[]> => {
    const response = await api.get('/api/models')
    return response.data.models
  },
}

export default api

