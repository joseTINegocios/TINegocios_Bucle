import { ScheduleType } from './enums';

export interface Schedule {
  type: ScheduleType;
  time?: string;
  intervalHours?: number;
  daysOfWeek?: string[];
  date?: Date;
  startDate?: Date;
}

export interface Block {
  id: string;
  title: string;
  status: string;
  entityId: string;
  parentBlockId?: string | null;
  type: string;
  data: Record<string, unknown>;
  schedule?: Schedule | null;
}

export interface BlockTreeNode extends Block {
  children: BlockTreeNode[];
}

export interface Entity {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  type: string;
  meta: Record<string, unknown>;
  blocks: Block[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface History {
  id: string;
  entityId: string;
  blockId: string;
  scheduledDate: Date;
  executedAt?: Date;
  status: 'done' | 'missed';
  completedCount?: number;
  note?: string;
  blockName: string;
  blockType?: string;
  entityName: string;
  entityType?: string;
  categoryName?: string;
}

export interface Document {
  id: string;
  entityId: string;
  title: string;
  url: string;
  type: 'pdf' | 'image' | 'note' | 'link';
  createdAt: Date;
}

export interface NavItem {
  label: string;
  icon: string;
  href: string;
}

export interface TimeRemaining {
  nextExecution: Date | null;
  days: number;
  hours: number;
  minutes: number;
}