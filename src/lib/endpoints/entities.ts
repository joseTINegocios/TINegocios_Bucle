import { fetchApi } from '@/lib/client/fetch-client';
import type { ApiEntity } from '@/lib/types/api-types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const entitiesApi = {
  getAll: () => fetchApi<ApiEntity[]>('/entities'),
  get: (id: string) => fetchApi<ApiEntity>(`/entities/${id}`),
  getByCategory: (categoryId: string) => fetchApi<ApiEntity[]>(`/entities/category/${categoryId}`),
  create: (payload: { categoryId: string; name: string; description: string; type?: string; meta?: Record<string, unknown> }) =>
    fetchApi<ApiEntity>('/entities', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<{ name: string; description: string; type?: string; meta?: Record<string, unknown> }>) =>
    fetchApi<ApiEntity>(`/entities/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  updateMeta: (id: string, meta: Record<string, unknown>) =>
    fetchApi<ApiEntity>(`/entities/${id}/meta`, { method: 'PATCH', body: JSON.stringify({ meta }) }),
  delete: async (id: string) => {
    const res = await fetch(`${API_URL}/entities/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
  },
};