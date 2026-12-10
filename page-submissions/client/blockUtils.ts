import {
  DEFAULT_FORMATION_SIDE_LABEL,
  DEFAULT_STARTER_CHIP_SLUGS,
  DEFAULT_STARTER_FORMATION,
} from '../shared/deckDefaults';
import { DEFAULT_CHIP_FORMATION_SLOTS } from '../shared/formationSlots';
import { SAMPLE_SKILL_CARD_REFS } from '../shared/skillDefaults';
import {
  EMPTY_TABLE_COLUMN_COUNT,
  EMPTY_TABLE_ROW_COUNT,
  emptyTableCells,
  emptyTableHeaders,
} from '../shared/tableDefaults';
import type {
  PageSubmissionBlock,
  PageSubmissionBlockKind,
  PageSubmissionFormationGrid,
  PageSubmissionTableRow,
} from '../shared/types';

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

export function createEmptyTableRow(columnCount: number): PageSubmissionTableRow {
  return { id: newBlockId(), cells: emptyTableCells(columnCount) };
}

export function createBlock(kind: PageSubmissionBlockKind): PageSubmissionBlock {
  if (kind === 'image') {
    return { id: newBlockId(), kind };
  }
  if (kind === 'table') {
    const tableHeaders = emptyTableHeaders(EMPTY_TABLE_COLUMN_COUNT);
    return {
      id: newBlockId(),
      kind: 'table',
      tableHeaders,
      tableRows: Array.from({ length: EMPTY_TABLE_ROW_COUNT }, () =>
        createEmptyTableRow(tableHeaders.length),
      ),
      tableFirstColumnIsRowHeader: true,
    };
  }
  if (kind === 'characterDeck') {
    return {
      id: newBlockId(),
      kind: 'characterDeck',
      formation: DEFAULT_STARTER_FORMATION.map((row) => [...row]) as PageSubmissionFormationGrid,
      chipSlugs: [...DEFAULT_STARTER_CHIP_SLUGS],
      chipFormationSlots: [...DEFAULT_CHIP_FORMATION_SLOTS],
      formationSideLabel: DEFAULT_FORMATION_SIDE_LABEL,
    };
  }
  if (kind === 'skillCards') {
    return {
      id: newBlockId(),
      kind: 'skillCards',
      skills: SAMPLE_SKILL_CARD_REFS.map((s) => ({ ...s, id: newBlockId() })),
    };
  }
  return { id: newBlockId(), kind, text: '' };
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