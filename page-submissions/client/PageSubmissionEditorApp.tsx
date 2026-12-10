import { useMemo, useState } from 'react';
import type { PageSubmissionBlock, PageSubmissionDocument } from '../shared/types';
import { pageSubmissionDocumentSchema } from '../shared/validate';
import { submitPageSubmission } from './api';
import { createBlock, moveBlock } from './blockUtils';
import { DocumentPreview } from './DocumentPreview';

const fieldClass =
  'mt-1 w-full rounded border border-[var(--g8-border,#ccc)] bg-white px-3 py-2 text-sm text-[var(--g8-text,#222)]';

const defaultDocument = (): PageSubmissionDocument => ({
  title: '',
  blocks: [createBlock('h2'), createBlock('paragraph')],
});

export default function PageSubmissionEditorApp() {
  const [submitterName, setSubmitterName] = useState('');
  const [submitterEmail, setSubmitterEmail] = useState('');
  const [document, setDocument] = useState<PageSubmissionDocument>(defaultDocument);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  const turnstileKey = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY as string | undefined;

  const docForPreview = useMemo(() => document, [document]);

  function updateBlock(id: string, patch: Partial<PageSubmissionBlock>) {
    setDocument((d) => ({
      ...d,
      blocks: d.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  }

  function removeBlock(id: string) {
    setDocument((d) => ({
      ...d,
      blocks: d.blocks.length <= 1 ? d.blocks : d.blocks.filter((b) => b.id !== id),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const parsed = pageSubmissionDocumentSchema.safeParse(document);
    if (!parsed.success) {
      setMessage('タイトルとブロック内容を確認してください。');
      return;
    }
    if (!submitterName.trim() || !submitterEmail.trim()) {
      setMessage('提出者名とメールアドレスを入力してください。');
      return;
    }

    setSubmitting(true);
    try {
      await submitPageSubmission({
        submitter_name: submitterName.trim(),
        submitter_email: submitterEmail.trim(),
        document: parsed.data,
        turnstile_token: turnstileKey ? 'dev-bypass' : undefined,
      });
      setMessage('提出が完了しました。運営が確認します。');
      setDocument(defaultDocument());
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '送信に失敗しました');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="ps-editor">
      <p className="ps-lead">
        見出し・本文・画像 URL を入力し、プレビューで確認してから運営に提出します（ログイン不要）。
      </p>

      <form onSubmit={(e) => void handleSubmit(e)} className="ps-editor-form">
        <section className="ps-section content-panel">
          <h2 className="ps-section-title">提出者情報</h2>
          <label className="ps-label">
            お名前
            <input
              className={fieldClass}
              value={submitterName}
              onChange={(e) => setSubmitterName(e.target.value)}
              maxLength={64}
              required
            />
          </label>
          <label className="ps-label">
            連絡先メール
            <input
              type="email"
              className={fieldClass}
              value={submitterEmail}
              onChange={(e) => setSubmitterEmail(e.target.value)}
              maxLength={254}
              required
            />
          </label>
        </section>

        <section className="ps-section content-panel">
          <h2 className="ps-section-title">原稿</h2>
          <label className="ps-label">
            ページタイトル（h1 相当）
            <input
              className={fieldClass}
              value={document.title}
              onChange={(e) => setDocument((d) => ({ ...d, title: e.target.value }))}
              maxLength={120}
              required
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
                        setDocument((d) => ({ ...d, blocks: moveBlock(d.blocks, block.id, -1) }))
                      }
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="ps-btn ps-btn--ghost"
                      disabled={index === document.blocks.length - 1}
                      onClick={() =>
                        setDocument((d) => ({ ...d, blocks: moveBlock(d.blocks, block.id, 1) }))
                      }
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="ps-btn ps-btn--ghost"
                      onClick={() => removeBlock(block.id)}
                    >
                      削除
                    </button>
                  </div>
                </div>

                {block.kind === 'image' ? (
                  <>
                    <label className="ps-label">
                      画像 URL（https）
                      <input
                        className={fieldClass}
                        value={block.imageUrl ?? ''}
                        onChange={(e) => updateBlock(block.id, { imageUrl: e.target.value })}
                        placeholder="https://example.com/image.webp"
                      />
                    </label>
                    <label className="ps-label">
                      代替テキスト（任意）
                      <input
                        className={fieldClass}
                        value={block.imageAlt ?? ''}
                        onChange={(e) => updateBlock(block.id, { imageAlt: e.target.value })}
                        maxLength={200}
                      />
                    </label>
                  </>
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
              onClick={() => setDocument((d) => ({ ...d, blocks: [...d.blocks, createBlock('h2')] }))}
            >
              + h2
            </button>
            <button
              type="button"
              className="ps-btn"
              onClick={() => setDocument((d) => ({ ...d, blocks: [...d.blocks, createBlock('h3')] }))}
            >
              + h3
            </button>
            <button
              type="button"
              className="ps-btn"
              onClick={() =>
                setDocument((d) => ({ ...d, blocks: [...d.blocks, createBlock('paragraph')] }))
              }
            >
              + 本文
            </button>
            <button
              type="button"
              className="ps-btn"
              onClick={() => setDocument((d) => ({ ...d, blocks: [...d.blocks, createBlock('image')] }))}
            >
              + 画像
            </button>
          </div>
        </section>

        <section className="ps-section content-panel">
          <div className="ps-preview-head">
            <h2 className="ps-section-title">プレビュー</h2>
            <button
              type="button"
              className="ps-btn ps-btn--ghost"
              onClick={() => setShowPreview((v) => !v)}
            >
              {showPreview ? '隠す' : '表示'}
            </button>
          </div>
          {showPreview && <DocumentPreview document={docForPreview} />}
        </section>

        <div className="ps-submit-row">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? '送信中…' : '運営に提出する'}
          </button>
        </div>
      </form>

      {message && <p className="ps-message">{message}</p>}
    </div>
  );
}