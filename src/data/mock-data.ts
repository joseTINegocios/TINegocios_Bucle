import { Entity, Category, Block, History } from '@/types';

export type FieldType = 'string' | 'number' | 'date' | 'boolean';

export interface FieldDefinition {
  id: string;
  scope: 'entity' | 'block';
  entityType?: string;
  blockType?: string;
  name: string;
  label: string;
  fieldType: FieldType;
  required?: boolean;
}

export const categories: Category[] = [
  { id: 'cat-1', name: 'Viajes', icon: '✈️' },
  { id: 'cat-2', name: 'Medicamentos', icon: '💊' },
  { id: 'cat-3', name: 'Finanzas', icon: '💰' },
  { id: 'cat-4', name: 'Hogar', icon: '🏠' },
  { id: 'cat-5', name: 'Negocios', icon: '🏪' },
];

export const fieldDefinitions: FieldDefinition[] = [
  { id: 'fd-1', scope: 'entity', entityType: 'trip', name: 'destination', label: 'Destino', fieldType: 'string', required: true },
  { id: 'fd-2', scope: 'entity', entityType: 'trip', name: 'date', label: 'Fecha', fieldType: 'date', required: true },
  { id: 'fd-3', scope: 'entity', entityType: 'medication', name: 'dosage', label: 'Dosis', fieldType: 'string' },
  { id: 'fd-4', scope: 'entity', entityType: 'medication', name: 'frequency', label: 'Frecuencia', fieldType: 'string' },
  { id: 'fd-5', scope: 'entity', entityType: 'finance', name: 'currency', label: 'Moneda', fieldType: 'string' },
  { id: 'fd-6', scope: 'entity', entityType: 'finance', name: 'limit', label: 'Límite', fieldType: 'number' },
  { id: 'fd-7', scope: 'block', blockType: 'task', name: 'title', label: 'Título', fieldType: 'string', required: true },
  { id: 'fd-8', scope: 'block', blockType: 'task', name: 'description', label: 'Descripción', fieldType: 'string' },
  { id: 'fd-9', scope: 'block', blockType: 'task', name: 'status', label: 'Estado', fieldType: 'string' },
  { id: 'fd-10', scope: 'block', blockType: 'payment', name: 'title', label: 'Título', fieldType: 'string' },
  { id: 'fd-11', scope: 'block', blockType: 'payment', name: 'amount', label: 'Monto', fieldType: 'number', required: true },
  { id: 'fd-12', scope: 'block', blockType: 'payment', name: 'status', label: 'Estado', fieldType: 'string' },
  { id: 'fd-13', scope: 'block', blockType: 'reminder', name: 'title', label: 'Título', fieldType: 'string' },
  { id: 'fd-14', scope: 'block', blockType: 'reminder', name: 'description', label: 'Descripción', fieldType: 'string' },
];

export function validateFields(scope: 'entity' | 'block', type: string, data: Record<string, unknown>): void {
  const applicableDefinitions = fieldDefinitions.filter((fd) => {
    if (scope === 'entity' && fd.entityType === type) return true;
    if (scope === 'block' && fd.blockType === type) return true;
    return false;
  });

  for (const def of applicableDefinitions) {
    const value = data[def.name];

    if (def.required && (value === undefined || value === null)) {
      throw new Error(
        `Campo requerido faltante: "${def.name}" (${scope}: ${type})`
      );
    }

    if (value === undefined || value === null) continue;

    switch (def.fieldType) {
      case 'string':
        if (typeof value !== 'string') {
          throw new Error(
            `Tipo inválido para "${def.name}": esperado string, recibido ${typeof value}`
          );
        }
        break;
      case 'number':
        if (typeof value !== 'number') {
          throw new Error(
            `Tipo inválido para "${def.name}": esperado number, recibido ${typeof value}`
          );
        }
        break;
      case 'boolean':
        if (typeof value !== 'boolean') {
          throw new Error(
            `Tipo inválido para "${def.name}": esperado boolean, recibido ${typeof value}`
          );
        }
        break;
      case 'date':
        if (typeof value !== 'string' && !(value instanceof Date)) {
          throw new Error(
            `Tipo inválido para "${def.name}": esperado date (string o Date), recibido ${typeof value}`
          );
        }
        if (typeof value === 'string' && isNaN(Date.parse(value))) {
          throw new Error(
            `Fecha inválida para "${def.name}": "${value}" no es una fecha válida`
          );
        }
        break;
    }
  }
}

export const mockEntities: Entity[] = [
  {
    id: 'ent-1',
    categoryId: 'cat-1',
    name: 'Viaje a Brasil',
    description: 'Vacaciones familiares a Río de Janeiro',
    type: 'trip',
    meta: { destination: 'Río de Janeiro', date: '2026-06-15' },
    blocks: [
      {
        id: 'blk-1',
        entityId: 'ent-1',
        type: 'task',
        data: { title: 'Reservar vuelos', description: 'Buscar mejores precios para 4 pasajeros', status: 'done' },
      },
      {
        id: 'blk-2',
        entityId: 'ent-1',
        type: 'reminder',
        data: { title: 'Revisar pasaporte', description: 'Verificar fechas de expiración', status: 'pending' },
        schedule: { type: 'fixed', date: new Date('2026-05-01') },
      },
      {
        id: 'blk-3',
        entityId: 'ent-1',
        type: 'workflow',
        data: { title: 'Empacar equipaje', description: 'Items para playa + ciudad', status: 'pending', nextBlockId: 'blk-4' },
      },
      {
        id: 'blk-4',
        entityId: 'ent-1',
        type: 'workflow',
        data: { title: 'Traslado aeropuerto', description: 'Reservar chofer privado', status: 'pending', nextBlockId: null },
      },
    ],
  },
  {
    id: 'ent-2',
    categoryId: 'cat-2',
    name: 'Rutina de Ibuprofeno',
    description: 'Horario de medicamentos antiinflamatorios',
    type: 'medication',
    meta: { dosage: '400mg', frequency: 'Cada 8 horas' },
    blocks: [
      {
        id: 'blk-5',
        entityId: 'ent-2',
        type: 'reminder',
        data: { title: 'Dosis matutina', description: 'Tomar con el desayuno', status: 'done' },
        schedule: { type: 'fixed', time: '08:00' },
      },
      {
        id: 'blk-6',
        entityId: 'ent-2',
        type: 'reminder',
        data: { title: 'Dosis vespertina', description: 'Tomar después del almuerzo', status: 'pending' },
        schedule: { type: 'interval', intervalHours: 8 },
      },
      {
        id: 'blk-7',
        entityId: 'ent-2',
        type: 'reminder',
        data: { title: 'Dosis nocturna', description: 'Tomar antes de dormir', status: 'pending' },
        schedule: { type: 'fixed', time: '22:00' },
      },
    ],
  },
  {
    id: 'ent-3',
    categoryId: 'cat-3',
    name: 'Presupuesto del hogar',
    description: 'Seguimiento de gastos y pagos mensuales',
    type: 'finance',
    meta: { currency: 'CLP', limit: 1500000 },
    blocks: [
      {
        id: 'blk-8',
        entityId: 'ent-3',
        type: 'payment',
        data: { title: 'Cuenta de luz', description: 'Proveedor Enel', amount: 45000, status: 'pending' },
        schedule: { type: 'weekly', daysOfWeek: ['lunes'], time: '10:00' },
      },
      {
        id: 'blk-9',
        entityId: 'ent-3',
        type: 'payment',
        data: { title: 'Internet', description: 'Fibra óptica Movistar', amount: 29000, status: 'done' },
        schedule: { type: 'fixed', date: new Date('2026-04-20') },
      },
      {
        id: 'blk-10',
        entityId: 'ent-3',
        type: 'task',
        data: { title: 'Revisar suscripciones', description: 'Cancelar servicios sin usar', status: 'pending' },
      },
    ],
  },
  {
    id: 'ent-4',
    categoryId: 'cat-4',
    name: 'Mantenimiento del hogar',
    description: 'Tareas regulares de limpieza y mantenimiento',
    type: 'home',
    meta: { propertySize: '120m2' },
    blocks: [
      {
        id: 'blk-11',
        entityId: 'ent-4',
        type: 'task',
        data: { title: 'Aspirar salas', description: 'Todas las áreas alfombradas', status: 'done' },
      },
      {
        id: 'blk-12',
        entityId: 'ent-4',
        type: 'task',
        data: { title: 'Limpiar baños', description: 'Baño principal + baño de visitas', status: 'pending' },
      },
      {
        id: 'blk-13',
        entityId: 'ent-4',
        type: 'reminder',
        data: { title: 'Regar plantas', description: 'Plantas de interior + exterior', status: 'pending' },
        schedule: { type: 'interval', intervalHours: 72 },
      },
    ],
  },
  {
    id: 'ent-5',
    categoryId: 'cat-5',
    name: 'Restaurante La Costa',
    description: 'Operación diaria del restaurante',
    type: 'restaurant',
    meta: {
      openingHours: '09:00 - 23:00',
      staff: 5,
      location: 'Santiago'
    },
    blocks: [
      {
        id: 'blk-20',
        entityId: 'ent-5',
        type: 'workflow',
        data: {
          title: 'Abrir restaurante',
          description: 'Checklist de apertura',
          status: 'pending',
          nextBlockId: 'blk-21'
        }
      },
      {
        id: 'blk-21',
        entityId: 'ent-5',
        type: 'workflow',
        data: {
          title: 'Encender cocina',
          description: 'Prender hornos y revisar gas',
          status: 'pending',
          nextBlockId: 'blk-22'
        }
      },
      {
        id: 'blk-22',
        entityId: 'ent-5',
        type: 'workflow',
        data: {
          title: 'Preparar ingredientes',
          description: 'Cortar verduras, revisar stock',
          status: 'done',
          nextBlockId: null
        }
      },
      {
        id: 'blk-23',
        entityId: 'ent-5',
        type: 'reminder',
        data: {
          title: 'Revisar inventario',
          description: 'Ver stock de ingredientes clave',
          status: 'pending'
        },
        schedule: { type: 'fixed', time: '10:00' }
      },
      {
        id: 'blk-24',
        entityId: 'ent-5',
        type: 'reminder',
        data: {
          title: 'Limpieza cocina',
          description: 'Limpieza profunda diaria',
          status: 'pending'
        },
        schedule: { type: 'fixed', time: '22:30' }
      },
      {
        id: 'blk-25',
        entityId: 'ent-5',
        type: 'payment',
        data: {
          title: 'Proveedor de verduras',
          description: 'Pago semanal',
          amount: 120000,
          status: 'pending'
        },
        schedule: {
          type: 'weekly',
          daysOfWeek: ['lunes'],
          time: '09:00'
        }
      },
      {
        id: 'blk-26',
        entityId: 'ent-5',
        type: 'task',
        data: {
          title: 'Actualizar menú del día',
          description: 'Definir platos según stock',
          status: 'pending'
        }
      },
      {
        id: 'blk-27',
        entityId: 'ent-5',
        type: 'task',
        data: {
          title: 'Revisar reservas',
          description: 'Confirmar reservas del día',
          status: 'done'
        }
      }
    ],
  },
];

export const mockHistory: History[] = [
  { id: 'hist-1', entityId: 'ent-1', blockId: 'blk-1', date: new Date('2026-04-20'), status: 'done' },
  { id: 'hist-2', entityId: 'ent-2', blockId: 'blk-5', date: new Date('2026-04-26T08:00:00'), status: 'done' },
  { id: 'hist-3', entityId: 'ent-3', blockId: 'blk-9', date: new Date('2026-04-20'), status: 'done' },
  { id: 'hist-4', entityId: 'ent-4', blockId: 'blk-11', date: new Date('2026-04-25'), status: 'done' },
];

for (const entity of mockEntities) {
  validateFields('entity', entity.type, entity.meta);
  for (const block of entity.blocks) {
    validateFields('block', block.type, block.data);
  }
}