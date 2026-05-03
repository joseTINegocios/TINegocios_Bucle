'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Entity, Block, History, getOverdueBlocks, getBlockStatus } from '@/types';
import { categoriesApi } from '@/lib/endpoints/categories';
import { entitiesApi } from '@/lib/endpoints/entities';
import { historyApi } from '@/lib/endpoints/history';
import { transformCategory, transformEntity } from '@/lib/api';
import { startNotificationPolling } from '@/lib/notifications';
import { getPendingNotificationCount } from '@/lib/notification-ui';
import Sidebar from '@/components/sidebar/Sidebar';
import EntitySelector from '@/components/entities/EntitySelector';
import EntityHeader from '@/components/entities/EntityHeader';
import BlockCard from '@/components/blocks/BlockCard';
import StatusBadge from '@/components/ui/StatusBadge';
import BlockDetailPanel from '@/components/blocks/BlockDetailPanel';
import ProgressIndicator from '@/components/ui/ProgressIndicator';
import CRUDPanel from '@/components/crud/CRUDPanel';

export default function Dashboard() {
  const router = useRouter();
  const [categories, setCategories] = useState<{ id: string; name: string; icon: string }[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [editingBlock, setEditingBlock] = useState<Block | null>(null);
  const [editingEntity, setEditingEntity] = useState<Entity | null>(null);
  const [editingCategory, setEditingCategory] = useState<{ id: string; name: string; icon: string } | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [history, setHistory] = useState<History[]>([]);
  const [showOverdueOnly, setShowOverdueOnly] = useState(false);
const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cats, ents, hist] = await Promise.all([
          categoriesApi.getAll(),
          entitiesApi.getAll(),
          historyApi.getAll(),
        ]);
        if (!cancelled) {
          setCategories(cats.map(transformCategory));
          setEntities(ents.map(transformEntity));
          setHistory(hist);
        }
      } catch (e) {
        console.error('Failed to load data:', e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

const refreshHistory = async () => {
    const hist = await historyApi.getAll();
    setHistory(hist);
  };

  useEffect(() => {
    const stopPolling = startNotificationPolling(
      () => entities,
      60000
    );
    return stopPolling;
  }, [entities]);

  const handleEntityCreated = (entity: Entity) => {
    setEntities(prev => [...prev, entity]);
    setSelectedEntity(entity);
    setSelectedBlock(null);
  };

  const refreshEntity = async () => {
    if (selectedEntity) {
      try {
        const updated = await entitiesApi.get(selectedEntity.id);
        const transformed = transformEntity(updated);
        
        if (selectedBlock) {
          const updatedBlock = transformed.blocks.find(b => b.id === selectedBlock.id);
          if (updatedBlock) {
            setSelectedBlock(updatedBlock);
          }
        }
        
        setSelectedEntity(transformed);
        setEntities(prev => prev.map(e => e.id === transformed.id ? transformed : e));
      } catch (e) {
        console.error('Failed to refresh entity:', e);
      }
    }
  };

const pendingBlocks = selectedEntity?.blocks?.filter(b => {
    if (!b.schedule) return b.status === 'pending' || !b.status;
    return getBlockStatus(b, history, new Date()) !== 'done';
  }) || [];
  
  const doneBlocks = selectedEntity?.blocks?.filter(b => {
    if (!b.schedule) return b.status === 'done';
    return getBlockStatus(b, history, new Date()) === 'done';
  }) || [];

  const { progress, visiblePendingBlocks, visibleDoneBlocks } = useMemo(() => {
    const allPending = pendingBlocks;
    const allDone = doneBlocks;

    const visPending = allPending.filter(b => b.type !== 'workflow');
    const visDone = allDone.filter(b => b.type !== 'workflow');
    const totalCount = (selectedEntity?.blocks || []).filter(b => b.type !== 'workflow').length;
    const prog = totalCount > 0
      ? Math.round(allDone.length / totalCount * 100)
      : 0;

    return {
      progress: isNaN(prog) ? 0 : prog,
      visiblePendingBlocks: visPending,
      visibleDoneBlocks: visDone
    };
  }, [pendingBlocks, doneBlocks, selectedEntity]);

  const allBlocks = useMemo(() => {
    return entities.flatMap(e => e.blocks || []);
  }, [entities]);

  const notificationCount = useMemo(() => {
    return getPendingNotificationCount(allBlocks, history);
  }, [allBlocks, history]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-slate-900">
        <div className="text-gray-500 dark:text-gray-400">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900">
      <Sidebar 
        notificationCount={notificationCount} 
        onNavigate={(href) => router.push(href)} 
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className={`bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4 ${selectedBlock || editingBlock || editingEntity || editingCategory ? 'mr-96' : ''}`}>
          <EntitySelector
            categories={categories}
            entities={entities}
            selectedEntityId={selectedEntity?.id}
            selectedCategoryId={selectedCategoryId}
            onEntitySelect={(entityId: string) => {
              const entity = entities.find(e => e.id === entityId);
              if (entity) {
                setSelectedEntity(entity);
                setSelectedBlock(null);
              }
            }}
            onCategorySelect={(categoryId: string) => {
              setSelectedCategoryId(categoryId);
              setSelectedEntity(null);
              setSelectedBlock(null);
            }}
            onCategoryEdit={(category) => setEditingCategory(category)}
          />
          <CRUDPanel
            categories={categories}
            selectedEntity={selectedEntity}
            entityToEdit={editingEntity}
            categoryToEdit={editingCategory}
            editingBlock={editingBlock}
            onEditModeClose={() => {
              setEditingBlock(null);
              setEditingEntity(null);
              setEditingCategory(null);
            }}
            onEntityCreated={handleEntityCreated}
            onEntityUpdated={(entity) => {
              setEntities(prev => prev.map(e => e.id === entity.id ? entity : e));
              if (selectedEntity?.id === entity.id) {
                setSelectedEntity(entity);
              }
              setEditingEntity(null);
            }}
            onEntityDeleted={(entityId) => {
              setEntities(prev => prev.filter(e => e.id !== entityId));
              if (selectedEntity?.id === entityId) {
                setSelectedEntity(null);
              }
              setEditingEntity(null);
            }}
            onBlockCreated={refreshEntity}
            onBlockUpdated={refreshEntity}
            onBlockDeleted={() => {
              if (selectedBlock) {
                setSelectedBlock(null);
              }
              refreshEntity();
            }}
            onCategoryCreated={(category) => {
              setCategories(prev => [...prev, category]);
            }}
            onCategoryUpdated={(category) => {
              setCategories(prev => prev.map(c => c.id === category.id ? category : c));
            }}
            onCategoryDeleted={(categoryId) => {
              setCategories(prev => prev.filter(c => c.id !== categoryId));
            }}
          />
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className={`flex-1 overflow-y-auto ${selectedBlock || editingBlock || editingEntity || editingCategory ? 'mr-96' : ''}`}>
            {selectedEntity ? (
<div className="p-6 space-y-6">
          <EntityHeader
            entity={selectedEntity}
            blocks={selectedEntity.blocks || []}
            history={history}
            onEdit={(entity) => setEditingEntity(entity)}
            onOverdueClick={() => setShowOverdueOnly(true)}
          />

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-center">
              <ProgressIndicator value={progress} size="lg" showLabel />
            </div>
</div>

        {showOverdueOnly && (
          <div className="p-4 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-amber-700 dark:text-amber-300">Tareas Vencidas</h3>
              <button
                onClick={() => setShowOverdueOnly(false)}
                className="text-xs text-amber-600 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-medium"
              >
                ✕ Cerrar
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
              {selectedEntity?.blocks
                .filter(b => {
                  const overdueBlocks = getOverdueBlocks(selectedEntity.blocks, history);
                  return overdueBlocks.some(ob => ob.id === b.id);
                })
                .map((block) => (
                  <BlockCard
                    key={block.id}
                    block={block}
                    history={history}
                    isSelected={selectedBlock?.id === block.id}
                    onClick={() => setSelectedBlock(block.id === selectedBlock?.id ? null : block)}
                    onEdit={() => setEditingBlock(block)}
                  />
                ))}
            </div>
          </div>
        )}

        {pendingBlocks.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Tareas Activas ({pendingBlocks.length})</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                      {visiblePendingBlocks.map((block) => (
                        <BlockCard
                          key={block.id}
                          block={block}
                          history={history}
                          isSelected={selectedBlock?.id === block.id}
                          onClick={() => setSelectedBlock(block.id === selectedBlock?.id ? null : block)}
                          onEdit={() => setEditingBlock(block)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {doneBlocks.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Completados ({doneBlocks.length})</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                      {visibleDoneBlocks.map((block) => (
                        <BlockCard
                          key={block.id}
                          block={block}
                          history={history}
                          isSelected={selectedBlock?.id === block.id}
                          onClick={() => setSelectedBlock(block.id === selectedBlock?.id ? null : block)}
                          onEdit={() => setEditingBlock(block)}
                        />
                      ))}
                    </div>
                  </div>
                )}

<div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Historial</h3>
                  <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    {history
                      .filter(h => h.entityId === selectedEntity.id)
                      .map((h) => (
                          <div
                            key={h.id}
                            className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-slate-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-slate-700/50"
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-2 h-2 rounded-full ${h.status === 'done' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                              <div>
                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                  {h.blockName || 'Bloque eliminado'}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {new Date(h.scheduledDate).toLocaleString()}
                                </p>
                              </div>
                            </div>
                            <StatusBadge status={h.status} />
                          </div>
                        ))}
                    {history.filter(h => h.entityId === selectedEntity.id).length === 0 && (
                      <div className="p-4 text-sm text-gray-400 dark:text-gray-500 text-center">Sin historial</div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500">
                <div className="text-center">
                  <span className="text-6xl">📁</span>
                  <p className="mt-4 text-lg">Selecciona una entidad para comenzar</p>
                </div>
              </div>
            )}
          </div>

          {selectedBlock && (
            <div className="w-96 border-l border-gray-200 dark:border-slate-700 fixed right-0 top-0 bottom-0">
<BlockDetailPanel
                  block={selectedBlock}
                  allBlocks={selectedEntity?.blocks || []}
                  history={history}
                  entity={selectedEntity}
                  onClose={() => setSelectedBlock(null)}
                  onRefreshHistory={refreshHistory}
                  onMarkDone={(updatedBlock) => {
                    refreshHistory();
                    setEntities(prev => prev.map(e =>
                      e.id === selectedEntity?.id
                        ? { ...e, blocks: e.blocks.map(b => b.id === updatedBlock.id ? updatedBlock : b) }
                        : e
                    ));
                    if (selectedEntity) {
                      setSelectedEntity({ ...selectedEntity, blocks: selectedEntity.blocks.map(b => b.id === updatedBlock.id ? updatedBlock : b) });
                    }
                    setSelectedBlock(null);
                  }}
                />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}