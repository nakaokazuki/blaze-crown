import type { PageSubmissionBlock, PageSubmissionBlockKind } from '../shared/types';

export function newBlockId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    /* secure context などで失敗したときはフォールバック */
  }
  return `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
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