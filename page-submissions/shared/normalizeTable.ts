import { emptyTableCells, emptyTableHeaders, EMPTY_TABLE_COLUMN_COUNT } from './tableDefaults';
import type { PageSubmissionBlock, PageSubmissionTableRow } from './types';

type LegacyRow = {
  id: string;
  label?: string;
  col2?: string;
  col3?: string;
  cells?: string[];
};

export type NormalizedTable = {
  headers: string[];
  rows: PageSubmissionTableRow[];
  firstColumnIsRowHeader: boolean;
};

export function normalizeTableBlock(block: PageSubmissionBlock): NormalizedTable {
  const firstColumnIsRowHeader = block.tableFirstColumnIsRowHeader !== false;
  const rawHeaders = block.tableHeaders;
  const rawRows = block.tableRows as LegacyRow[] | undefined;

  if (!rawHeaders?.length || !rawRows?.length) {
    const headers = emptyTableHeaders(EMPTY_TABLE_COLUMN_COUNT);
    return {
      headers,
      rows: [{ id: 'fallback', cells: emptyTableCells(headers.length) }],
      firstColumnIsRowHeader,
    };
  }

  // 旧形式（label / col2 / col3）
  if (rawRows[0] && 'label' in rawRows[0] && !('cells' in rawRows[0])) {
    const headers =
      rawHeaders.length >= 3
        ? [...rawHeaders]
        : ['列1', '列2', '列3'].map((f, i) => rawHeaders[i] ?? f);
    const rows: PageSubmissionTableRow[] = rawRows.map((r) => ({
      id: r.id,
      cells: [r.label ?? '', r.col2 ?? '', r.col3 ?? ''],
    }));
    return { headers, rows, firstColumnIsRowHeader };
  }

  const headers = [...rawHeaders];
  const colCount = headers.length;
  const rows = rawRows.map((r) => {
    const cells = [...(r.cells ?? [])];
    while (cells.length < colCount) cells.push('');
    if (cells.length > colCount) cells.length = colCount;
    return { id: r.id, cells };
  });

  return { headers, rows, firstColumnIsRowHeader };
}