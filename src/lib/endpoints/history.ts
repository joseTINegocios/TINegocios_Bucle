import { fetchApi } from '@/lib/client/fetch-client';
import type { ApiHistory } from '@/lib/types/api-types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const historyApi = {
  getAll: () => fetchApi<ApiHistory[]>('/history'),
  get: (id: string) => fetchApi<ApiHistory>(`/history/${id}`),
  create: (payload: { entityId: string; blockId: string; status: string; date?: string; note?: Record<string, unknown> }) =>
    fetchApi<ApiHistory>('/history', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<{ status: string; note?: Record<string, unknown> }>) =>
    fetchApi<ApiHistory>(`/history/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  delete: async (id: string) => {
    const res = await fetch(`${API_URL}/history/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
  },
};