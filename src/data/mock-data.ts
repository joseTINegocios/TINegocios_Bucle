import { Entity, Category, Block, History, Schedule, ScheduleType, BlockTreeNode } from '@/types';

export const categories: Category[] = [
  { id: 'cat-1', name: 'Viajes', icon: '✈️' },
  { id: 'cat-2', name: 'Medicamentos', icon: '💊' },
  { id: 'cat-3', name: 'Finanzas', icon: '💰' },
  { id: 'cat-4', name: 'Hogar', icon: '🏠' },
  { id: 'cat-5', name: 'Negocios', icon: '🏪' },
];

export const mockEntities: Entity[] = [
  {
    id: 'ent-1',
    categoryId: 'cat-1',
    name: 'Viaje a Brasil',
    description: 'Vacaciones familiares a Río de Janeiro',
    type: 'trip',
    meta: { destination: 'Río de Janeiro', date: '2026-06-15' },
    blocks: [
      { id: 'blk-1', entityId: 'ent-1', type: 'task', data: { title: 'Reservar vuelos', description: 'Buscar mejores precios', status: 'done' } },
      { id: 'blk-2', entityId: 'ent-1', type: 'reminder', data: { title: 'Revisar pasaporte', status: 'pending' }, schedule: { type: 'fixed', date: new Date('2026-05-01') } },
    ],
  },
  {
    id: 'ent-5',
    categoryId: 'cat-5',
    name: 'Lanzamiento Producto',
    description: 'Workflow de lanzamiento',
    type: 'project',
    meta: {},
    blocks: [
      { id: 'wf-root-1', entityId: 'ent-5', parentBlockId: null, type: 'workflow', data: { title: 'Empacar equipaje', status: 'pending' } },
      { id: 'wf-child-1', entityId: 'ent-5', parentBlockId: 'wf-root-1', type: 'step', data: { title: 'Hacer maleta', status: 'pending' } },
      { id: 'wf-child-2', entityId: 'ent-5', parentBlockId: 'wf-root-1', type: 'step', data: { title: 'Revisar documentos', status: 'pending' } },
    ],
  },
  {
    id: 'ent-2',
    categoryId: 'cat-2',
    name: 'Rutina de Ibuprofeno',
    description: 'Horario de medicamentos',
    type: 'medication',
    meta: { dosage: '400mg', frequency: 'Cada 8 horas' },
    blocks: [
      { id: 'blk-3', entityId: 'ent-2', type: 'reminder', data: { title: 'Dosis matutina', status: 'done' }, schedule: { type: 'fixed', time: '08:00' } },
    ],
  },
  {
    id: 'ent-3',
    categoryId: 'cat-3',
    name: 'Presupuesto del hogar',
    description: 'Gastos mensuales',
    type: 'finance',
    meta: { currency: 'CLP', limit: 1500000 },
    blocks: [
      { id: 'blk-4', entityId: 'ent-3', type: 'payment', data: { title: 'Cuenta de luz', amount: 45000, status: 'pending' } },
    ],
  },
];

export const mockHistory: History[] = [
  { id: 'hist-1', entityId: 'ent-1', blockId: 'blk-1', date: new Date('2026-04-20'), status: 'done' },
];

let nextEntityId = mockEntities.length + 1;
let nextBlockId = 10;

function generateEntityId(): string {
  return `ent-${nextEntityId++}`;
}

function generateBlockId(): string {
  return `blk-${nextBlockId++}`;
}

export interface CreateEntityInput {
  categoryId: string;
  name: string;
  description: string;
  type?: string;
  meta?: Record<string, unknown>;
}

export function createEntity(input: CreateEntityInput): Entity {
  const entity: Entity = {
    id: generateEntityId(),
    categoryId: input.categoryId,
    name: input.name,
    description: input.description,
    type: (input.type || 'generic') as Entity['type'],
    meta: input.meta || {},
    blocks: [],
  };
  
  mockEntities.push(entity);
  return entity;
}

export function updateEntity(entityId: string, updates: Partial<Omit<Entity, 'id' | 'blocks'>>): Entity | null {
  const entityIndex = mockEntities.findIndex((e) => e.id === entityId);
  if (entityIndex === -1) return null;
  
  mockEntities[entityIndex] = { ...mockEntities[entityIndex], ...updates };
  return mockEntities[entityIndex];
}

export function deleteEntity(entityId: string): boolean {
  const entityIndex = mockEntities.findIndex((e) => e.id === entityId);
  if (entityIndex === -1) return false;
  
  mockEntities.splice(entityIndex, 1);
  return true;
}

export function getEntityById(entityId: string): Entity | null {
  return mockEntities.find((e) => e.id === entityId) || null;
}

export function getEntitiesByCategory(categoryId: string): Entity[] {
  return mockEntities.filter((e) => e.categoryId === categoryId);
}

export function addEntityMeta(entityId: string, key: string, value: unknown): Entity | null {
  const entity = getEntityById(entityId);
  if (!entity) return null;
  
  entity.meta[key] = value;
  return entity;
}

export function updateEntityMeta(entityId: string, meta: Record<string, unknown>): Entity | null {
  const entity = getEntityById(entityId);
  if (!entity) return null;
  
  entity.meta = { ...entity.meta, ...meta };
  return entity;
}

export interface CreateBlockInput {
  entityId: string;
  type?: string;
  data?: Record<string, unknown>;
  schedule?: Schedule | null;
  parentBlockId?: string | null;
}

export function createBlock(input: CreateBlockInput): Block | null {
  const entity = getEntityById(input.entityId);
  if (!entity) return null;
  
  const block: Block = {
    id: generateBlockId(),
    entityId: input.entityId,
    parentBlockId: input.parentBlockId ?? undefined,
    type: (input.type || 'task') as Block['type'],
    data: input.data || {},
    schedule: input.schedule || null,
  };
  
  entity.blocks.push(block);
  return block;
}

export function buildBlockTree(blocks: Block[]): BlockTreeNode[] {
  const blockMap = new Map<string, BlockTreeNode>();
  const roots: BlockTreeNode[] = [];
  
  blocks.forEach(block => {
    blockMap.set(block.id, { ...block, children: [] });
  });
  
  blocks.forEach(block => {
    const node = blockMap.get(block.id)!;
    if (block.parentBlockId) {
      const parent = blockMap.get(block.parentBlockId);
      if (parent) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    } else {
      roots.push(node);
    }
  });
  
  return roots;
}

export function getWorkflowDescendants(blockId: string, allBlocks: Block[]): Block[] {
  const tree = buildBlockTree(allBlocks);
  const result: Block[] = [];
  
  function traverse(node: BlockTreeNode) {
    result.push(node);
    node.children.forEach(child => traverse(child));
  }
  
  const rootNode = tree.find(n => n.id === blockId);
  if (rootNode) {
    traverse(rootNode);
  }
  
  return result;
}

export function updateBlock(blockId: string, updates: Partial<Omit<Block, 'id' | 'entityId'>>): Block | null {
  for (const entity of mockEntities) {
    const blockIndex = entity.blocks.findIndex((b) => b.id === blockId);
    if (blockIndex !== -1) {
      entity.blocks[blockIndex] = { ...entity.blocks[blockIndex], ...updates };
      return entity.blocks[blockIndex];
    }
  }
  return null;
}

export function deleteBlock(blockId: string): boolean {
  for (const entity of mockEntities) {
    const blockIndex = entity.blocks.findIndex((b) => b.id === blockId);
    if (blockIndex !== -1) {
      entity.blocks.splice(blockIndex, 1);
      return true;
    }
  }
  return false;
}

export function getBlockById(blockId: string): Block | null {
  for (const entity of mockEntities) {
    const block = entity.blocks.find((b) => b.id === blockId);
    if (block) return block;
  }
  return null;
}

export function addBlockData(blockId: string, key: string, value: unknown): Block | null {
  const block = getBlockById(blockId);
  if (!block) return null;
  
  block.data[key] = value;
  return block;
}

export function updateBlockData(blockId: string, data: Record<string, unknown>): Block | null {
  const block = getBlockById(blockId);
  if (!block) return null;
  
  block.data = { ...block.data, ...data };
  return block;
}

let nextCategoryId = categories.length + 1;

function generateCategoryId(): string {
  return `cat-${nextCategoryId++}`;
}

export interface CreateCategoryInput {
  name: string;
  icon: string;
}

export function createCategory(input: CreateCategoryInput): Category {
  const category: Category = {
    id: generateCategoryId(),
    name: input.name,
    icon: input.icon,
  };
  
  categories.push(category);
  return category;
}

export function updateCategory(categoryId: string, updates: Partial<Omit<Category, 'id'>>): Category | null {
  const categoryIndex = categories.findIndex((c) => c.id === categoryId);
  if (categoryIndex === -1) return null;
  
  categories[categoryIndex] = { ...categories[categoryIndex], ...updates };
  return categories[categoryIndex];
}

export function deleteCategory(categoryId: string): boolean {
  const categoryIndex = categories.findIndex((c) => c.id === categoryId);
  if (categoryIndex === -1) return false;
  
  categories.splice(categoryIndex, 1);
  return true;
}

export function getCategoryById(categoryId: string): Category | null {
  return categories.find((c) => c.id === categoryId) || null;
}

export interface CreateScheduleInput {
  type: ScheduleType;
  time?: string;
  intervalHours?: number;
  daysOfWeek?: string[];
  date?: Date;
}

export function createSchedule(input: CreateScheduleInput): Schedule {
  return {
    type: input.type,
    time: input.time,
    intervalHours: input.intervalHours,
    daysOfWeek: input.daysOfWeek,
    date: input.date,
  };
}

export function updateSchedule(schedule: Schedule, updates: Partial<CreateScheduleInput>): Schedule {
  return { ...schedule, ...updates };
}