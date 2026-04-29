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
  scheduledDate: string;
  executedAt?: string;
  status: 'done' | 'missed';
  completedCount?: number;
  note?: string;
  blockName?: string;
  blockType?: string;
  entityName?: string;
  entityType?: string;
  categoryName?: string;
}