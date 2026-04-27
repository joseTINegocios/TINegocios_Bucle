'use client';

import { useState } from 'react';
import { Entity, Block } from '@/types';
import { categories as allCategories, mockEntities, mockHistory } from '@/data/mock-data';
import Sidebar from '@/components/sidebar/Sidebar';
import EntitySelector from '@/components/entities/EntitySelector';
import EntityHeader from '@/components/entities/EntityHeader';
import BlockDetailPanel from '@/components/blocks/BlockDetailPanel';
import CRUDPanel from '@/components/crud/CRUDPanel';

const typeColors: Record<string, string> = {
  task: 'bg-blue-100 text-blue-800',
  reminder: 'bg-orange-100 text-orange-800',
  payment: 'bg-green-100 text-green-800',
  workflow: 'bg-purple-100 text-purple-800',
};

export default function Dashboard() {
  const [categories] = useState(allCategories);
  const [entities, setEntities] = useState<Entity[]>(mockEntities);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(mockEntities[0] || null);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [history] = useState(mockHistory);

  const handleEntityCreated = (entity: Entity) => {
    setEntities([...mockEntities]);
    setSelectedEntity(entity);
    setSelectedBlock(null);
  };

  const handleBlockCreated = (block: Block) => {
    if (selectedEntity) {
      const updatedEntity = mockEntities.find(e => e.id === selectedEntity.id);
      if (updatedEntity) {
        setSelectedEntity({ ...updatedEntity });
      }
    }
  };

  const handleBlockSelect = (block: Block) => {
    setSelectedBlock(block.id === selectedBlock?.id ? null : block);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white border-b border-gray-300 px-6 py-4">
          <EntitySelector
            categories={categories}
            entities={entities}
            selectedEntityId={selectedEntity?.id}
            onSelect={(entity) => {
              setSelectedEntity(entity);
              setSelectedBlock(null);
            }}
          />
        </div>

        <div className="bg-yellow-50 border-b-4 border-yellow-500 px-6 py-3">
          <CRUDPanel
            categories={categories}
            entities={entities}
            selectedEntity={selectedEntity}
            onEntityCreated={handleEntityCreated}
            onBlockCreated={handleBlockCreated}
          />
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6">
            {selectedEntity ? (
              <>
                <EntityHeader entity={selectedEntity} />

                <div className="bg-white rounded-xl border-2 border-gray-300 p-4 mt-4">
                  <h2 className="text-lg font-bold text-gray-800 mb-4">Todos los Bloques</h2>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {selectedEntity?.blocks
                      .filter((block) => block.type !== 'step')
                      .map((block) => (
                      <div
                        key={block.id}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                          selectedBlock?.id === block.id
                            ? 'border-indigo-500 bg-indigo-50 shadow'
                            : 'border-gray-300 bg-white hover:border-indigo-300 hover:shadow'
                        }`}
                        onClick={() => handleBlockSelect(block)}
                      >
                        <div className="flex items-start justify-between">
                          <h4 className="font-bold text-gray-900">{(block.data.title as string) || 'Sin título'}</h4>
                          <span className={`px-2 py-0.5 text-xs font-bold rounded ${typeColors[block.type] || 'bg-gray-200 text-gray-800'}`}>
                            {block.type.toUpperCase()}
                          </span>
                        </div>
                        {block.data.description !== undefined ? (
                          <p className="text-sm text-gray-600 mt-2">
                            {(block.data.description as string) || ''}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <span className="text-6xl">📁</span>
                  <p className="mt-4 text-lg font-bold">Selecciona una entidad</p>
                </div>
              </div>
            )}
          </div>

          {selectedBlock && (
            <div className="w-96 border-l-4 border-gray-300 bg-white">
              <BlockDetailPanel
                block={selectedBlock}
                history={history}
                onMarkDone={(block) => console.log('Mark done:', block.id)}
                onClose={() => setSelectedBlock(null)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}