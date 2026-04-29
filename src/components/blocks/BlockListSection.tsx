'use client';

import { Block } from '@/types';
import BlockCard from './BlockCard';

interface BlockListSectionProps {
  title: string;
  blocks: Block[];
  icon?: string;
  selectedBlockId?: string | null;
  onBlockSelect?: (block: Block) => void;
  onBlockEdit?: (block: Block) => void;
}

export default function BlockListSection({
  title,
  blocks,
  icon = '📋',
  selectedBlockId,
  onBlockSelect,
  onBlockEdit,
}: BlockListSectionProps) {
  if (blocks.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <h3 className="font-semibold text-gray-800 dark:text-gray-200">{title}</h3>
        <span className="px-2 py-0.5 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full">
          {blocks.length}
        </span>
      </div>
      <div className="space-y-2">
        {blocks.map((block) => (
          <BlockCard
            key={block.id}
            block={block}
            isSelected={selectedBlockId === block.id}
            onClick={() => onBlockSelect?.(block)}
            onEdit={onBlockEdit ? () => onBlockEdit(block) : undefined}
          />
        ))}
      </div>
    </div>
  );
}