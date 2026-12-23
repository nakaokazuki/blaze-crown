import type { BetaDeckFormationRows } from './betaDeckTop5';

/** 後列中段・中列中段・前列中段（上段・下段は空） */
export function deckFormationMiddleRow(
  left: string,
  center: string,
  right: string,
): BetaDeckFormationRows {
  return [
    [null, null, null],
    [left, center, right],
    [null, null, null],
  ];
}