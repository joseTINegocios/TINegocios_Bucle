'use client';

import { useState, useMemo } from 'react';
import { Entity, Block } from '@/types';
import { categories as allCategories, mockEntities, mockHistory } from '@/data/mock-data';

const [categories, setCategories] = useState(allCategories);
import Sidebar from '@/components/sidebar/Sidebar';
import EntitySelector from '@/components/entities/EntitySelector';
import EntityHeader from '@/components/entities/EntityHeader';
import BlockCard from '@/components/blocks/BlockCard';
import StatusBadge from '@/components/ui/StatusBadge';
import BlockDetailPanel from '@/components/blocks/BlockDetailPanel';
import ProgressIndicator from '@/components/ui/ProgressIndicator';
import CRUDPanel from '@/components/crud/CRUDPanel';

export default function Dashboard() {
  const [entities, setEntities] = useState<Entity[]>(mockEntities);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(mockEntities[0]);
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
        setSelectedEntity({...updatedEntity});
      }
    }
  };

  const pendingBlocks = selectedEntity?.blocks.filter(b => (b.data.status as string) === 'pending') || [];
  const doneBlocks = selectedEntity?.blocks.filter(b => (b.data.status as string) === 'done') || [];
  
  const { progress, visiblePendingBlocks, visibleDoneBlocks } = useMemo(() => {
    const blocks = selectedEntity?.blocks || [];
    const referencedIds = new Set<string>();
    
    blocks.forEach(b => {
      const nextBlockId = b.data.nextBlockId as string | undefined;
      if (nextBlockId) {
        referencedIds.add(nextBlockId);
      }
    });
    
    const allPending = blocks.filter(b => (b.data.status as string) === 'pending');
    const allDone = blocks.filter(b => (b.data.status as string) === 'done');
    
    const visPending = allPending.filter(b => 
      b.type !== 'workflow' || !referencedIds.has(b.id)
    );
    const visDone = allDone.filter(b => 
      b.type !== 'workflow' || !referencedIds.has(b.id)
    );
    const prog = Math.round((allDone.length / blocks.length) * 100);
    
    return { 
      progress: isNaN(prog) ? 0 : prog,
      visiblePendingBlocks: visPending,
      visibleDoneBlocks: visDone
    };
  }, [selectedEntity, entities]);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <EntitySelector
            categories={categories}
            entities={entities}
            selectedEntityId={selectedEntity?.id}
            onSelect={(entity) => {
              setSelectedEntity(entity);
              setSelectedBlock(null);
            }}
          />
          <CRUDPanel
            categories={categories}
            entities={entities}
            selectedEntity={selectedEntity}
            onEntityCreated={handleEntityCreated}
            onBlockCreated={handleBlockCreated}
          />
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className={`flex-1 overflow-y-auto ${selectedBlock ? 'mr-96' : ''}`}>
            {selectedEntity ? (
              <div className="p-6 space-y-6">
                <EntityHeader entity={selectedEntity} />

                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-800">Progreso</h3>
                    <span className="text-sm text-gray-500">{progress}%</span>
                  </div>
                  <ProgressIndicator value={progress} size="lg" showLabel />
                </div>

                {pendingBlocks.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Tareas Activas ({pendingBlocks.length})</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                      {visiblePendingBlocks.map((block) => (
                        <BlockCard
                          key={block.id}
                          block={block}
                          isSelected={selectedBlock?.id === block.id}
                          onClick={() => setSelectedBlock(block.id === selectedBlock?.id ? null : block)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {doneBlocks.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Completados ({doneBlocks.length})</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                      {visibleDoneBlocks.map((block) => (
                        <BlockCard
                          key={block.id}
                          block={block}
                          isSelected={selectedBlock?.id === block.id}
                          onClick={() => setSelectedBlock(block.id === selectedBlock?.id ? null : block)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Historial</h3>
                  <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    {history
                      .filter(h => h.entityId === selectedEntity.id)
                      .map((h) => {
                        const block = selectedEntity.blocks.find(b => b.id === h.blockId);
                        return (
                          <div
                            key={h.id}
                            className="flex items-center justify-between p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
                          >
                            <div className="flex items-center gap-3">
                              <span className="w-2 h-2 rounded-full bg-indigo-600" />
                              <div>
                                <p className="text-sm font-medium text-gray-800">
                                  {(block?.data.title as string) || 'Bloque desconocido'}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {new Date(h.date).toLocaleString()}
                                </p>
                              </div>
                            </div>
                            <StatusBadge status={h.status} />
                          </div>
                        );
                      })}
                    {history.filter(h => h.entityId === selectedEntity.id).length === 0 && (
                      <div className="p-4 text-sm text-gray-400 text-center">Sin historial</div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                  <span className="text-6xl">📁</span>
                  <p className="mt-4 text-lg">Selecciona una entidad para comenzar</p>
                </div>
              </div>
            )}
          </div>

          {selectedBlock && (
            <div className="w-96 border-l border-gray-200 fixed right-0 top-0 bottom-0">
              <BlockDetailPanel
                block={selectedBlock}
                allBlocks={selectedEntity?.blocks || []}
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