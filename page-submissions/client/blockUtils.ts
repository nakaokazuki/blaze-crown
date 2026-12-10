import type { PageSubmissionBlock, PageSubmissionBlockKind } from '../shared/types';

export function newBlockId(): string {
  return crypto.randomUUID();
}

export function createBlock(kind: PageSubmissionBlockKind): PageSubmissionBlock {
  return { id: newBlockId(), kind, text: kind === 'image' ? undefined : '' };
}

export function moveBlock(blocks: PageSubmissionBlock[], id: string, dir: -1 | 1): PageSubmissionBlock[] {
  const idx = blocks.findIndex((b) => b.id === id);
  if (idx < 0) return blocks;
  const next = idx + dir;
  if (next < 0 || next >= blocks.length) return blocks;
  const copy = [...blocks];
  const [item] = copy.splice(idx, 1);
  copy.splice(next, 0, item);
  return copy;
}