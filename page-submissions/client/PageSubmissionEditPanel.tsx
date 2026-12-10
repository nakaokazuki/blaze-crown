import type { RefObject } from 'react';
import type { PageSubmissionBlock, PageSubmissionDocument } from '../shared/types';
import type { TurnstileHandle } from './TurnstileWidget';
import { createBlock, moveBlock } from './blockUtils';
import { PageSubmissionImageField } from './PageSubmissionImageField';

const fieldClass =
  'mt-1 w-full rounded border border-[var(--g8-border,#ccc)] bg-white px-3 py-2 text-base text-[var(--g8-text,#222)] sm:text-sm';

type Props = {
  document: PageSubmissionDocument;
  onChange: (document: PageSubmissionDocument) => void;
  turnstileRef: RefObject<TurnstileHandle | null>;
};

export function PageSubmissionEditPanel({ document, onChange, turnstileRef }: Props) {
  function updateBlock(id: string, patch: Partial<PageSubmissionBlock>) {
    onChange({
      ...document,
      blocks: document.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  }

  function removeBlock(id: string) {
    if (document.blocks.length <= 1) return;
    onChange({
      ...document,
      blocks: document.blocks.filter((b) => b.id !== id),
    });
  }

  return (
    <div className="ps-edit-panel content-panel">
      <label className="ps-label">
        ページタイトル（h1 相当）
        <input
          className={fieldClass}
          value={document.title}
          onChange={(e) => onChange({ ...document, title: e.target.value })}
          maxLength={120}
        />
      </label>

      <div className="ps-blocks">
        {document.blocks.map((block, index) => (
          <div key={block.id} className="ps-block-card">
            <div className="ps-block-toolbar">
              <span className="ps-block-kind">
                {block.kind === 'h2' && '見出し h2'}
                {block.kind === 'h3' && '見出し h3'}
                {block.kind === 'paragraph' && '本文'}
                {block.kind === 'image' && '画像'}
              </span>
              <div className="ps-block-actions">
                <button
                  type="button"
                  className="ps-btn ps-btn--ghost"
                  disabled={index === 0}
                  onClick={() =>
                    onChange({ ...document, blocks: moveBlock(document.blocks, block.id, -1) })
                  }
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="ps-btn ps-btn--ghost"
                  disabled={index === document.blocks.length - 1}
                  onClick={() =>
                    onChange({ ...document, blocks: moveBlock(document.blocks, block.id, 1) })
                  }
                >
                  ↓
                </button>
                <button type="button" className="ps-btn ps-btn--ghost" onClick={() => removeBlock(block.id)}>
                  削除
                </button>
              </div>
            </div>

            {block.kind === 'image' ? (
              <PageSubmissionImageField
                imageUrl={block.imageUrl ?? ''}
                imageAlt={block.imageAlt ?? ''}
                turnstileRef={turnstileRef}
                onChange={(patch) => updateBlock(block.id, patch)}
              />
            ) : (
              <label className="ps-label">
                テキスト
                {block.kind === 'paragraph' ? (
                  <textarea
                    className={fieldClass}
                    rows={4}
                    value={block.text ?? ''}
                    onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                  />
                ) : (
                  <input
                    className={fieldClass}
                    value={block.text ?? ''}
                    onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                    maxLength={200}
                  />
                )}
              </label>
            )}
          </div>
        ))}
      </div>

      <div className="ps-add-buttons">
        <button
          type="button"
          className="ps-btn"
          onClick={() => onChange({ ...document, blocks: [...document.blocks, createBlock('h2')] })}
        >
          + h2
        </button>
        <button
          type="button"
          className="ps-btn"
          onClick={() => onChange({ ...document, blocks: [...document.blocks, createBlock('h3')] })}
        >
          + h3
        </button>
        <button
          type="button"
          className="ps-btn"
          onClick={() => onChange({ ...document, blocks: [...document.blocks, createBlock('paragraph')] })}
        >
          + 本文
        </button>
        <button
          type="button"
          className="ps-btn"
          onClick={() => onChange({ ...document, blocks: [...document.blocks, createBlock('image')] })}
        >
          + 画像
        </button>
      </div>
    </div>
  );
}