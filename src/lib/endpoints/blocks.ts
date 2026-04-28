import { fetchApi } from '@/lib/client/fetch-client';
import type { ApiBlock } from '@/lib/types/api-types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const blocksApi = {
  getAll: () => fetchApi<ApiBlock[]>('/blocks'),
  get: (id: string) => fetchApi<ApiBlock>(`/blocks/${id}`),
  create: (payload: { entityId: string; title: string; status?: string; type?: string; data?: Record<string, unknown>; schedule?: Record<string, unknown> | null; parentBlockId?: string | null }) =>
    fetchApi<ApiBlock>('/blocks', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<{ title?: string; status?: string; type?: string; data?: Record<string, unknown>; schedule?: Record<string, unknown> | null; parentBlockId?: string | null }>) =>
    fetchApi<ApiBlock>(`/blocks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  delete: async (id: string) => {
    const res = await fetch(`${API_URL}/blocks/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
  },
};