const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

import type { Block, Schedule, Category, Entity } from '@/types';

export interface ApiCategory {
  _id: string;
  name: string;
  icon: string;
}

export interface ApiBlock {
  _id: string;
  entityId: any;
  parentBlockId?: any | null;
  type: string;
  data: any;
  schedule?: any | null;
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
  console.log('fetchApi:', endpoint, options);
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API Error: ${res.status}`);
  return res.json();
}

export const api = {
  categories: {
    getAll: () => fetchApi<ApiCategory[]>('/categories'),
    get: (id: string) => fetchApi<ApiCategory>(`/categories/${id}`),
    create: (data: { name: string; icon: string }) =>
      fetchApi<ApiCategory>('/categories', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<{ name: string; icon: string }>) =>
      fetchApi<ApiCategory>(`/categories/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchApi<void>(`/categories/${id}`, { method: 'DELETE' }),
  },
  entities: {
    getAll: () => fetchApi<ApiEntity[]>('/entities'),
    get: (id: string) => fetchApi<ApiEntity>(`/entities/${id}`),
    getByCategory: (categoryId: string) => fetchApi<ApiEntity[]>(`/entities/category/${categoryId}`),
    create: (data: { categoryId: string; name: string; description: string; type?: string; meta?: Record<string, unknown> }) =>
      fetchApi<ApiEntity>('/entities', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<{ name: string; description: string; type?: string; meta?: Record<string, unknown> }>) =>
      fetchApi<ApiEntity>(`/entities/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    updateMeta: (id: string, meta: Record<string, unknown>) =>
      fetchApi<ApiEntity>(`/entities/${id}/meta`, { method: 'PATCH', body: JSON.stringify({ meta }) }),
    delete: (id: string) => fetchApi<void>(`/entities/${id}`, { method: 'DELETE' }),
  },
  blocks: {
    getAll: () => fetchApi<ApiBlock[]>('/blocks'),
    get: (id: string) => fetchApi<ApiBlock>(`/blocks/${id}`),
    create: (data: { entityId: string; type?: string; data?: Record<string, unknown>; schedule?: Record<string, unknown> | null; parentBlockId?: string | null }) =>
      fetchApi<ApiBlock>('/blocks', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<{ type?: string; data?: Record<string, unknown>; schedule?: Record<string, unknown> | null; parentBlockId?: string | null }>) =>
      fetchApi<ApiBlock>(`/blocks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchApi<void>(`/blocks/${id}`, { method: 'DELETE' }),
  },
  history: {
    getAll: () => fetchApi<ApiHistory[]>('/history'),
    get: (id: string) => fetchApi<ApiHistory>(`/history/${id}`),
    create: (data: { entityId: string; blockId: string; status: string; date?: string; note?: Record<string, unknown> }) =>
      fetchApi<ApiHistory>('/history', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<{ status: string; note?: Record<string, unknown> }>) =>
      fetchApi<ApiHistory>(`/history/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => fetchApi<void>(`/history/${id}`, { method: 'DELETE' }),
  },
};

export function transformCategory(apiCat: ApiCategory) {
  return { id: apiCat._id, name: apiCat.name, icon: apiCat.icon };
}

export function transformEntity(apiEnt: any): Entity {
  return {
    id: apiEnt._id,
    categoryId: typeof apiEnt.categoryId === 'string' ? apiEnt.categoryId : (apiEnt.categoryId?._id || ''),
    name: apiEnt.name || '',
    description: apiEnt.description || '',
    type: apiEnt.type || 'generic',
    meta: apiEnt.meta || {},
    blocks: (apiEnt.blocks || []).map((b: any) => transformBlock(b)),
  };
}

export function transformBlock(apiBlock: any): Block {
  return {
    id: apiBlock._id,
    entityId: typeof apiBlock.entityId === 'string' ? apiBlock.entityId : (apiBlock.entityId?._id || ''),
    parentBlockId: apiBlock.parentBlockId,
    type: apiBlock.type || 'task',
    data: apiBlock.data || {},
    schedule: apiBlock.schedule || null,
  };
}