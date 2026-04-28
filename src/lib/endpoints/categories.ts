import { fetchApi } from '@/lib/client/fetch-client';
import type { ApiCategory } from '@/lib/types/api-types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const categoriesApi = {
  getAll: () => fetchApi<ApiCategory[]>('/categories'),
  get: (id: string) => fetchApi<ApiCategory>(`/categories/${id}`),
  create: (payload: { name: string; icon: string }) =>
    fetchApi<ApiCategory>('/categories', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<{ name: string; icon: string }>) =>
    fetchApi<ApiCategory>(`/categories/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  delete: async (id: string) => {
    const res = await fetch(`${API_URL}/categories/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
  },
};