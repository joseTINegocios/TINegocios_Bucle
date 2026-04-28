import { Entity, Category, Block, History, Schedule, ScheduleType, BlockTreeNode } from '@/types';
import { categoriesApi } from '@/lib/endpoints/categories';
import { entitiesApi } from '@/lib/endpoints/entities';
import { blocksApi } from '@/lib/endpoints/blocks';
import { historyApi } from '@/lib/endpoints/history';
import { transformCategory, transformEntity, transformBlock } from '@/lib/api';

export async function getCategories(): Promise<Category[]> {
  const cats = await categoriesApi.getAll();
  return cats.map(transformCategory);
}

export async function getEntities(): Promise<Entity[]> {
  const ents = await entitiesApi.getAll();
  return ents.map(transformEntity);
}

export async function getEntityById(entityId: string): Promise<Entity | null> {
  try {
    const ent = await entitiesApi.get(entityId);
    return transformEntity(ent);
  } catch {
    return null;
  }
}

export async function getEntitiesByCategory(categoryId: string): Promise<Entity[]> {
  const ents = await entitiesApi.getByCategory(categoryId);
  return ents.map(transformEntity);
}

export async function createEntityEntity(input: {
  categoryId: string;
  name: string;
  description: string;
  type?: string;
  meta?: Record<string, unknown>;
}): Promise<Entity> {
  const created = await entitiesApi.create(input);
  return transformEntity(created);
}

export async function updateEntityEntity(entityId: string, updates: Partial<Omit<Entity, 'id' | 'blocks'>>): Promise<Entity | null> {
  try {
    const updated = await entitiesApi.update(entityId, updates);
    return transformEntity(updated);
  } catch {
    return null;
  }
}

export async function deleteEntityById(entityId: string): Promise<boolean> {
  try {
    await entitiesApi.delete(entityId);
    return true;
  } catch {
    return false;
  }
}

export async function addEntityMeta(entityId: string, key: string, value: unknown): Promise<Entity | null> {
  try {
    const entity = await getEntityById(entityId);
    if (!entity) return null;
    const updated = await entitiesApi.updateMeta(entityId, { ...entity.meta, [key]: value });
    return transformEntity(updated);
  } catch {
    return null;
  }
}

export async function updateEntityMeta(entityId: string, meta: Record<string, unknown>): Promise<Entity | null> {
  try {
    const updated = await entitiesApi.updateMeta(entityId, meta);
    return transformEntity(updated);
  } catch {
    return null;
  }
}

export async function createBlockEntity(input: {
  entityId: string;
  title: string;
  type?: string;
  data?: Record<string, unknown>;
  schedule?: Schedule | null;
  parentBlockId?: string | null;
}): Promise<Block | null> {
  try {
    const created = await blocksApi.create({
      entityId: input.entityId,
      title: input.title || 'Untitled',
      type: input.type,
      data: input.data,
      schedule: (input.schedule as unknown as Record<string, unknown>) ?? null,
      parentBlockId: input.parentBlockId,
    });
    return transformBlock(created);
  } catch {
    return null;
  }
}

export async function updateBlockEntity(blockId: string, updates: Partial<Omit<Block, 'id' | 'entityId'>>): Promise<Block | null> {
  try {
    const castUpdates = {
      ...updates,
      schedule: (updates.schedule as unknown as Record<string, unknown>) ?? null,
    };
    const updated = await blocksApi.update(blockId, castUpdates);
    return transformBlock(updated);
  } catch {
    return null;
  }
}

export async function deleteBlockById(blockId: string): Promise<boolean> {
  try {
    await blocksApi.delete(blockId);
    return true;
  } catch {
    return false;
  }
}

export async function getBlockById(blockId: string): Promise<Block | null> {
  try {
    const block = await blocksApi.get(blockId);
    return transformBlock(block);
  } catch {
    return null;
  }
}

export async function addBlockData(blockId: string, key: string, value: unknown): Promise<Block | null> {
  const block = await getBlockById(blockId);
  if (!block) return null;
  return updateBlockEntity(blockId, { data: { ...block.data, [key]: value } });
}

export async function updateBlockData(blockId: string, data: Record<string, unknown>): Promise<Block | null> {
  return updateBlockEntity(blockId, { data });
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

export interface CreateCategoryInput {
  name: string;
  icon: string;
}

export async function createCategoryEntity(input: CreateCategoryInput): Promise<Category> {
  const created = await categoriesApi.create(input);
  return { id: created._id, name: created.name, icon: created.icon };
}

export async function updateCategoryEntity(categoryId: string, updates: Partial<Omit<Category, 'id'>>): Promise<Category | null> {
  try {
    const updated = await categoriesApi.update(categoryId, updates);
    return { id: updated._id, name: updated.name, icon: updated.icon };
  } catch {
    return null;
  }
}

export async function deleteCategoryById(categoryId: string): Promise<boolean> {
  try {
    await categoriesApi.delete(categoryId);
    return true;
  } catch {
    return false;
  }
}

export async function getCategoryById(categoryId: string): Promise<Category | null> {
  try {
    const cat = await categoriesApi.get(categoryId);
    return { id: cat._id, name: cat.name, icon: cat.icon };
  } catch {
    return null;
  }
}

export async function getHistory(): Promise<History[]> {
  const hist = await historyApi.getAll();
  return hist.map(h => ({
    id: h._id,
    entityId: h.entityId,
    blockId: h.blockId,
    date: new Date(h.date),
    status: h.status,
    note: h.note,
  }));
}

export interface CreateScheduleInput {
  type: ScheduleType;
  time?: string;
  intervalHours?: number;
  daysOfWeek?: string[];
  date?: Date;
}

export function createScheduleEntity(input: CreateScheduleInput): Schedule {
  return {
    type: input.type,
    time: input.time,
    intervalHours: input.intervalHours,
    daysOfWeek: input.daysOfWeek,
    date: input.date,
  };
}

export function updateScheduleEntity(schedule: Schedule, updates: Partial<CreateScheduleInput>): Schedule {
  return { ...schedule, ...updates };
}