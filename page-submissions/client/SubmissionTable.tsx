import { useEffect, useRef } from 'react';
import { createEmptyTableRow } from './blockUtils';
import { normalizeTableBlock } from '../shared/normalizeTable';
import type { PageSubmissionBlock, PageSubmissionTableRow } from '../shared/types';

type ViewProps = {
  block: PageSubmissionBlock;
};

function displayCell(text: string) {
  return text.trim() ? text : '　';
}

export function SubmissionTableView({ block }: ViewProps) {
  const { headers, rows, firstColumnIsRowHeader } = normalizeTableBlock(block);

  return (
    <div className="wiki-table-scroll not-prose">
      <table className="wiki-table wiki-recruit-table">
        <thead>
          <tr>
            {headers.map((h, colIndex) => (
              <th key={`h-${colIndex}`} scope="col">
                {displayCell(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {row.cells.map((cell, colIndex) => {
                const isRowHead = firstColumnIsRowHeader && colIndex === 0;
                if (isRowHead) {
                  return (
                    <th key={`${row.id}-${colIndex}`} scope="row">
                      {displayCell(cell)}
                    </th>
                  );
                }
                return <td key={`${row.id}-${colIndex}`}>{displayCell(cell)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type EditableCellProps = {
  value: string;
  placeholder: string;
  maxLength?: number;
  onChange: (value: string) => void;
  onFocus?: () => void;
  cellTag: 'th' | 'td';
  scope?: 'row' | 'col';
};

function EditableTableCell({
  value,
  placeholder,
  maxLength,
  onChange,
  onFocus,
  cellTag: Tag,
  scope,
}: EditableCellProps) {
  const ref = useRef<HTMLElement>(null);
  const editing = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || editing.current) return;
    const next = value ?? '';
    if (el.innerText.replace(/\r\n/g, '\n') !== next) {
      el.innerText = next;
    }
  }, [value]);

  function commit(el: HTMLElement) {
    let text = el.innerText.replace(/\r\n/g, '\n').replace(/\n/g, ' ').trim();
    if (el.innerText !== text) el.innerText = text;
    if (maxLength != null && text.length > maxLength) {
      text = text.slice(0, maxLength);
      el.innerText = text;
    }
    onChange(text);
  }

  return (
    <Tag
      ref={ref as never}
      scope={scope}
      className="ps-editable-table-cell"
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      onFocus={() => {
        editing.current = true;
        onFocus?.();
      }}
      onBlur={(e) => {
        editing.current = false;
        commit(e.currentTarget);
      }}
      onInput={(e) => commit(e.currentTarget)}
    />
  );
}

type EditableProps = {
  block: PageSubmissionBlock;
  onChange: (patch: Partial<PageSubmissionBlock>) => void;
  onFocusBlock?: () => void;
};

export function EditableSubmissionTable({ block, onChange, onFocusBlock }: EditableProps) {
  const { headers, rows, firstColumnIsRowHeader } = normalizeTableBlock(block);

  function commitTable(nextHeaders: string[], nextRows: PageSubmissionTableRow[]) {
    onChange({ tableHeaders: nextHeaders, tableRows: nextRows });
  }

  function setHeader(colIndex: number, value: string) {
    const nextHeaders = [...headers];
    nextHeaders[colIndex] = value;
    commitTable(nextHeaders, rows);
  }

  function setCell(rowId: string, colIndex: number, value: string) {
    const nextRows = rows.map((r) => {
      if (r.id !== rowId) return r;
      const cells = [...r.cells];
      cells[colIndex] = value;
      return { ...r, cells };
    });
    commitTable(headers, nextRows);
  }

  return (
    <div className="ps-editable-table-wrap">
      <div className="wiki-table-scroll not-prose">
        <table className="wiki-table wiki-recruit-table">
          <thead>
            <tr>
              {headers.map((h, colIndex) => (
                <EditableTableCell
                  key={`h-${colIndex}`}
                  cellTag="th"
                  scope="col"
                  value={h}
                  placeholder={`列${colIndex + 1}`}
                  maxLength={80}
                  onChange={(v) => setHeader(colIndex, v)}
                  onFocus={onFocusBlock}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell, colIndex) => {
                  const isRowHead = firstColumnIsRowHeader && colIndex === 0;
                  return (
                    <EditableTableCell
                      key={`${row.id}-${colIndex}`}
                      cellTag={isRowHead ? 'th' : 'td'}
                      scope={isRowHead ? 'row' : undefined}
                      value={cell}
                      placeholder={isRowHead ? '行見出し' : '内容'}
                      maxLength={isRowHead ? 200 : 500}
                      onChange={(v) => setCell(row.id, colIndex, v)}
                      onFocus={onFocusBlock}
                    />
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SubmissionTableControls({ block, onChange }: EditableProps) {
  const { headers, rows } = normalizeTableBlock(block);

  function commitTable(nextHeaders: string[], nextRows: PageSubmissionTableRow[]) {
    onChange({ tableHeaders: nextHeaders, tableRows: nextRows });
  }

  function addRow() {
    commitTable(headers, [...rows, createEmptyTableRow(headers.length)]);
  }

  function removeLastRow() {
    if (rows.length <= 1) return;
    commitTable(headers, rows.slice(0, -1));
  }

  function addColumn() {
    const nextHeaders = [...headers, ''];
    const nextRows = rows.map((r) => ({ ...r, cells: [...r.cells, ''] }));
    commitTable(nextHeaders, nextRows);
  }

  function removeLastColumn() {
    if (headers.length <= 1) return;
    const nextHeaders = headers.slice(0, -1);
    const nextRows = rows.map((r) => ({ ...r, cells: r.cells.slice(0, -1) }));
    commitTable(nextHeaders, nextRows);
  }

  return (
    <div className="ps-editable-table-actions">
      <button type="button" className="ps-btn" onClick={addRow}>
        ＋ 行を追加（縦）
      </button>
      <button
        type="button"
        className="ps-btn ps-btn--ghost"
        disabled={rows.length <= 1}
        onClick={removeLastRow}
      >
        最後の行を削除
      </button>
      <button type="button" className="ps-btn" onClick={addColumn}>
        ＋ 列を追加（横）
      </button>
      <button
        type="button"
        className="ps-btn ps-btn--ghost"
        disabled={headers.length <= 1}
        onClick={removeLastColumn}
      >
        最後の列を削除
      </button>
    </div>
  );
}