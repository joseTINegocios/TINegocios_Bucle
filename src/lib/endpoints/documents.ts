import { fetchApi } from '@/lib/client/fetch-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export type DocumentType = 'file' | 'image' | 'pdf' | 'note' | 'link';

export interface ApiDocument {
  _id: string;
  blockId?: string;
  entityId?: string;
  title: string;
  type: DocumentType;
  url?: string;
  content?: string;
  createdAt: string;
}

export interface UploadResponse {
  url: string;
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
}

export const getFullUploadUrl = (url: string): string => {
  if (!url) return url;
  if (url.startsWith('http')) return url;
  return `${API_URL}${url}`;
};

export const documentsApi = {
  getAll: (blockId?: string, entityId?: string) => {
    const params = new URLSearchParams();
    if (blockId) params.append('blockId', blockId);
    if (entityId) params.append('entityId', entityId);
    const query = params.toString() ? `?${params.toString()}` : '';
    return fetchApi<ApiDocument[]>(`/documents${query}`);
  },

  get: (id: string) => fetchApi<ApiDocument>(`/documents/${id}`),

  create: (payload: {
    blockId?: string;
    entityId?: string;
    title: string;
    type: DocumentType;
    url?: string;
    content?: string;
  }) => fetchApi<ApiDocument>('/documents', { method: 'POST', body: JSON.stringify(payload) }),

  delete: async (id: string) => {
    const res = await fetch(`${API_URL}/documents/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
  },

  upload: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error(`Upload Error: ${res.status}`);
    const data = await res.json();
    return {
      ...data,
      url: getFullUploadUrl(data.url),
    };
  },
};