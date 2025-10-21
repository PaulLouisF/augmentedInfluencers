import axios from 'axios';
import {
  Influencer,
  CreateInfluencerDto,
  StrategyPlan,
  GenerateStrategyDto,
  GeneratedContent,
  GenerateContentDto,
} from '../types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Influencers API
export const influencersApi = {
  getAll: () => api.get<Influencer[]>('/influencers'),
  getById: (id: string) => api.get<Influencer>(`/influencers/${id}`),
  create: (data: CreateInfluencerDto) => api.post<Influencer>('/influencers', data),
  update: (id: string, data: Partial<CreateInfluencerDto>) =>
    api.patch<Influencer>(`/influencers/${id}`, data),
  delete: (id: string) => api.delete(`/influencers/${id}`),
};

// Strategy API
export const strategyApi = {
  generate: (data: GenerateStrategyDto) =>
    api.post<StrategyPlan>('/strategy/generate', data),
  getByInfluencer: (influencerId: string) =>
    api.get<StrategyPlan[]>(`/strategy/influencer/${influencerId}`),
  getById: (id: string) => api.get<StrategyPlan>(`/strategy/${id}`),
  update: (id: string, data: Partial<StrategyPlan>) =>
    api.patch<StrategyPlan>(`/strategy/${id}`, data),
  approve: (id: string) => api.post<StrategyPlan>(`/strategy/${id}/approve`),
  delete: (id: string) => api.delete(`/strategy/${id}`),
};

// Content API
export const contentApi = {
  generate: (data: GenerateContentDto) =>
    api.post<GeneratedContent>('/content/generate', data),
  getByStrategy: (strategyPlanId: string) =>
    api.get<GeneratedContent[]>(`/content/strategy/${strategyPlanId}`),
  getById: (id: string) => api.get<GeneratedContent>(`/content/${id}`),
  schedule: (data: { contentId: string; scheduledDate: string }) =>
    api.post<GeneratedContent>('/content/schedule', data),
  update: (id: string, data: Partial<GeneratedContent>) =>
    api.patch<GeneratedContent>(`/content/${id}`, data),
  delete: (id: string) => api.delete(`/content/${id}`),
};

// Instagram API
export const instagramApi = {
  testConnection: () => api.get('/instagram/test-connection'),
  post: (contentId: string) => api.post(`/instagram/post/${contentId}`),
};

export default api;
