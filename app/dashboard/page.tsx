'use client';

import { useState } from 'react';
import { Entity, Block } from '@/types';
import { categories, mockEntities, mockHistory } from '@/data/mock-data';
import Sidebar from '@/components/sidebar/Sidebar';
import EntitySelector from '@/components/entities/EntitySelector';
import EntityHeader from '@/components/entities/EntityHeader';
import BlockListSection from '@/components/blocks/BlockListSection';
import BlockDetailPanel from '@/components/blocks/BlockDetailPanel';

export default function Dashboard() {
  const [entities] = useState<Entity[]>(mockEntities);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(mockEntities[0]);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [history] = useState(mockHistory);

  const getBlocksByType = (type: string) => {
    if (!selectedEntity) return [];
    return selectedEntity.blocks.filter((b) => b.type === type);
  };

  const handleBlockSelect = (block: Block) => {
    setSelectedBlock(block.id === selectedBlock?.id ? null : block);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 flex overflow-hidden">
        <div className="w-80 border-r border-gray-200 bg-white flex flex-col">
          <EntitySelector
            categories={categories}
            entities={entities}
            selectedEntityId={selectedEntity?.id}
            onSelect={(entity) => {
              setSelectedEntity(entity);
              setSelectedBlock(null);
            }}
          />
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {selectedEntity ? (
              <>
                <BlockListSection
                  title="Active Reminders"
                  blocks={getBlocksByType('reminder')}
                  icon="🔔"
                  selectedBlockId={selectedBlock?.id}
                  onBlockSelect={handleBlockSelect}
                />
                <BlockListSection
                  title="Tasks"
                  blocks={getBlocksByType('task')}
                  icon="✅"
                  selectedBlockId={selectedBlock?.id}
                  onBlockSelect={handleBlockSelect}
                />
                <BlockListSection
                  title="Workflow Steps"
                  blocks={getBlocksByType('workflow')}
                  icon="🔗"
                  selectedBlockId={selectedBlock?.id}
                  onBlockSelect={handleBlockSelect}
                />
                <BlockListSection
                  title="Payments"
                  blocks={getBlocksByType('payment')}
                  icon="💳"
                  selectedBlockId={selectedBlock?.id}
                  onBlockSelect={handleBlockSelect}
                />
              </>
            ) : (
              <div className="text-center text-gray-400 py-8">
                <span className="text-4xl">📁</span>
                <p className="mt-2">Select an entity to view blocks</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          {selectedEntity && <EntityHeader entity={selectedEntity} />}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">All Blocks</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {selectedEntity?.blocks.map((block) => (
                  <div
                    key={block.id}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      selectedBlock?.id === block.id
                        ? 'border-indigo-300 bg-indigo-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                    onClick={() => handleBlockSelect(block)}
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="font-medium text-gray-900">{block.data.title}</h4>
                      <span className="px-2 py-0.5 text-xs bg-gray-100 rounded">
                        {block.type}
                      </span>
                    </div>
                    {block.data.description && (
                      <p className="text-sm text-gray-500 mt-1">
                        {block.data.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="w-96 border-l border-gray-200">
          <BlockDetailPanel
            block={selectedBlock}
            history={history}
            onMarkDone={(block) => console.log('Mark done:', block.id)}
            onClose={() => setSelectedBlock(null)}
          />
        </div>
      </div>
    </div>
  );
}