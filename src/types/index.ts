export type BlockType = 'task' | 'reminder' | 'payment' | 'step' | 'note' | 'workflow';
export type BlockStatus = 'pending' | 'done' | 'missed' | 'active';
export type ScheduleType = 'fixed' | 'interval' | 'cron' | 'weekly';

export interface Schedule {
  type: ScheduleType;
  time?: string;
  intervalHours?: number;
  daysOfWeek?: string[];
  date?: Date;
}

export interface Block {
  id: string;
  entityId: string;
  type: BlockType;
  data: {
    title: string;
    description?: string;
    status: BlockStatus;
    nextBlockId?: string | null;
    [key: string]: any;
  };
  schedule?: Schedule | null;
}

export interface Entity {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  type: 'trip' | 'medication' | 'finance' | 'home' | 'restaurant';
  meta: Record<string, any>;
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
  date: Date;
  status: 'done' | 'missed';
  note?: Record<string, any>;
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