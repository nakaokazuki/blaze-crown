import type {
  PageSubmissionChipFormationSlot,
  PageSubmissionFormationGrid,
} from './types';

export type PageSubmissionFormationSlotId = Exclude<PageSubmissionChipFormationSlot, null>;

export const FORMATION_SLOT_OPTIONS: {
  id: PageSubmissionFormationSlotId;
  label: string;
  row: 0 | 1 | 2;
  col: 0 | 1 | 2;
}[] = [
  { id: 'top-left', label: '左上', row: 0, col: 0 },
  { id: 'top', label: '上', row: 0, col: 1 },
  { id: 'top-right', label: '右上', row: 0, col: 2 },
  { id: 'left', label: '左', row: 1, col: 0 },
  { id: 'center', label: '中央', row: 1, col: 1 },
  { id: 'right', label: '右', row: 1, col: 2 },
  { id: 'bottom-left', label: '左下', row: 2, col: 0 },
  { id: 'bottom', label: '下', row: 2, col: 1 },
  { id: 'bottom-right', label: '右下', row: 2, col: 2 },
];

export const DEFAULT_CHIP_FORMATION_SLOTS: PageSubmissionFormationSlotId[] = [
  'top-right',
  'center',
  'right',
];

const slotById = new Map(FORMATION_SLOT_OPTIONS.map((o) => [o.id, o]));

export function buildFormationFromChipPlacements(
  chipSlugs: string[],
  slots: (PageSubmissionChipFormationSlot | undefined)[],
): PageSubmissionFormationGrid {
  const grid: PageSubmissionFormationGrid = [
    [null, null, null],
    [null, null, null],
    [null, null, null],
  ];
  chipSlugs.forEach((slug, index) => {
    const slotId = slots[index];
    if (!slug?.trim() || !slotId) return;
    const slot = slotById.get(slotId);
    if (!slot) return;
    grid[slot.row][slot.col] = slug;
  });
  return grid;
}

/** 既存データ用: グリッドから各チップのスロットを推定（先に見つかったマス） */
export function deriveChipFormationSlots(
  formation: PageSubmissionFormationGrid,
  chipSlugs: string[],
  fallback: PageSubmissionChipFormationSlot[] = DEFAULT_CHIP_FORMATION_SLOTS,
): PageSubmissionChipFormationSlot[] {
  const used = new Set<string>();

  return chipSlugs.map((slug, index) => {
    for (const opt of FORMATION_SLOT_OPTIONS) {
      const key = `${opt.row}-${opt.col}`;
      if (used.has(key)) continue;
      if (formation[opt.row][opt.col] === slug) {
        used.add(key);
        return opt.id;
      }
    }
    const fb = fallback[index];
    return fb ?? null;
  });
}