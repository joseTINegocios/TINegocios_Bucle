export type BlockType = 'task' | 'reminder' | 'payment' | 'step' | 'note' | 'workflow';
export type BlockStatus = 'pending' | 'done' | 'missed' | 'active';
export type ScheduleType = 'fixed' | 'interval' | 'cron' | 'weekly';
export type MetaFieldType = 'string' | 'number' | 'boolean' | 'date' | 'select';