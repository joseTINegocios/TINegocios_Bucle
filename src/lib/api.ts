const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

import type { Block, Entity } from '@/types';

export interface ApiCategory {
  _id: string;
  name: string;
  icon: string;
}

export interface ApiBlock {
  _id: string;
  title: string;
  status: string;
  entityId: string;
  parentBlockId?: string | null;
  type: string;
  data: Record<string, unknown>;
  schedule?: Record<string, unknown> | null;
}

export interface ApiEntity {
  _id: string;
  categoryId: string;
  name: string;
  description: string;
  type: string;
  meta: Record<string, unknown>;
  blocks: ApiBlock[];
}

export interface ApiHistory {
  _id: string;
  entityId: string;
  blockId: string;
  date: string;
  status: 'done' | 'missed';
  note?: Record<string, unknown>;
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API Error: ${res.status}`);
  const text = await res.text();
  if (!text || res.status === 204) return undefined as T;
  try {
    return JSON.parse(text);
  } catch {
    return undefined as T;
  }
}

export const api = {
  categories: {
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
  },
  entities: {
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
  },
  blocks: {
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
  },
  history: {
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
  },
};

export function transformCategory(apiCat: ApiCategory) {
  return { id: apiCat._id, name: apiCat.name, icon: apiCat.icon };
}

export function transformEntity(apiEnt: ApiEntity): Entity {
  return {
    id: apiEnt._id,
    categoryId: typeof apiEnt.categoryId === 'string' ? apiEnt.categoryId : (apiEnt.categoryId?._id || ''),
    name: apiEnt.name || '',
    description: apiEnt.description || '',
    type: apiEnt.type || 'generic',
    meta: apiEnt.meta || {},
    blocks: (apiEnt.blocks || []).map((b) => transformBlock(b)),
  };
}

export function transformBlock(apiBlock: ApiBlock): Block {
  return {
    id: apiBlock._id,
    title: apiBlock.title || '',
    status: apiBlock.status || 'pending',
    entityId: typeof apiBlock.entityId === 'string' ? apiBlock.entityId : (apiBlock.entityId?._id || ''),
    parentBlockId: apiBlock.parentBlockId,
    type: apiBlock.type || 'task',
    data: apiBlock.data || {},
    schedule: apiBlock.schedule || null,
  };
}