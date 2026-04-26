import { Entity, Category, Block, History } from '@/types';

export const categories: Category[] = [
  { id: 'cat-1', name: 'Viajes', icon: '✈️' },
  { id: 'cat-2', name: 'Medicamentos', icon: '💊' },
  { id: 'cat-3', name: 'Finanzas', icon: '💰' },
  { id: 'cat-4', name: 'Hogar', icon: '🏠' },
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
];

export const mockHistory: History[] = [
  { id: 'hist-1', entityId: 'ent-1', blockId: 'blk-1', date: new Date('2026-04-20'), status: 'done' },
  { id: 'hist-2', entityId: 'ent-2', blockId: 'blk-5', date: new Date('2026-04-26T08:00:00'), status: 'done' },
  { id: 'hist-3', entityId: 'ent-3', blockId: 'blk-9', date: new Date('2026-04-20'), status: 'done' },
  { id: 'hist-4', entityId: 'ent-4', blockId: 'blk-11', date: new Date('2026-04-25'), status: 'done' },
];