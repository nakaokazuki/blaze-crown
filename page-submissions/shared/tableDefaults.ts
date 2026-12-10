/** 新規表ブロックの初期列数・行数（すべて空） */
export const EMPTY_TABLE_COLUMN_COUNT = 2;
export const EMPTY_TABLE_ROW_COUNT = 1;

export function emptyTableHeaders(columnCount: number): string[] {
  return Array.from({ length: columnCount }, () => '');
}

export function emptyTableCells(columnCount: number): string[] {
  return Array.from({ length: columnCount }, () => '');
}