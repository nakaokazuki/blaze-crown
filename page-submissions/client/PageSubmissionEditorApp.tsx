import { useMemo, useRef, useState } from 'react';
import type { PageSubmissionDocument } from '../shared/types';
import { pageSubmissionDocumentSchema } from '../shared/validate';
import { submitPageSubmission } from './api';
import { createBlock } from './blockUtils';
import { DocumentPreview } from './DocumentPreview';
import { PageSubmissionEditPanel } from './PageSubmissionEditPanel';
import { PageSubmissionSubmitDialog } from './PageSubmissionSubmitDialog';
import { PreviewViewportSwitch, type PreviewViewport } from './PreviewViewportSwitch';
import { TurnstileWidget, type TurnstileHandle } from './TurnstileWidget';
import { requireTurnstileToken } from './turnstileToken';

const defaultDocument = (): PageSubmissionDocument => ({
  title: '',
  blocks: [createBlock('h2'), createBlock('paragraph')],
});

type Screen = 'preview' | 'edit';

export default function PageSubmissionEditorApp() {
  const [screen, setScreen] = useState<Screen>('preview');
  const [document, setDocument] = useState<PageSubmissionDocument>(defaultDocument);
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('mobile');
  const [submitOpen, setSubmitOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const turnstileRef = useRef<TurnstileHandle>(null);

  const docForPreview = useMemo(() => document, [document]);

  async function handleSubmitWithContact(name: string, email: string) {
    setMessage(null);

    const parsed = pageSubmissionDocumentSchema.safeParse(document);
    if (!parsed.success) {
      setMessage('タイトルとブロック内容を確認してください。編集から入力を完了してください。');
      setSubmitOpen(false);
      setScreen('edit');
      return;
    }
    if (!name || !email) {
      setMessage('お名前とメールアドレスを入力してください。');
      return;
    }

    setSubmitting(true);
    try {
      const turnstile_token = requireTurnstileToken(turnstileRef);
      await submitPageSubmission({
        submitter_name: name,
        submitter_email: email,
        document: parsed.data,
        turnstile_token,
      });
      setMessage('提出が完了しました。運営が確認します。');
      setSubmitOpen(false);
      setDocument(defaultDocument());
      setScreen('preview');
      turnstileRef.current?.reset();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : '送信に失敗しました');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="ps-workspace">
      <header className="ps-workspace-bar">
        {screen === 'preview' && (
          <PreviewViewportSwitch value={previewViewport} onChange={setPreviewViewport} />
        )}
        {screen === 'edit' && <p className="ps-workspace-bar-label m-0 text-sm font-bold">原稿を編集</p>}
        <div className="ps-workspace-bar-end">
          {screen === 'preview' ? (
            <>
              <button type="button" className="ps-btn" onClick={() => setSubmitOpen(true)}>
                提出する
              </button>
              <button type="button" className="btn-primary ps-workspace-edit-btn" onClick={() => setScreen('edit')}>
                編集
              </button>
            </>
          ) : (
            <button type="button" className="btn-primary" onClick={() => setScreen('preview')}>
              プレビュー
            </button>
          )}
        </div>
      </header>

      {screen === 'preview' ? (
        <main className="ps-workspace-preview-main" aria-label="プレビュー">
          <DocumentPreview document={docForPreview} viewport={previewViewport} />
        </main>
      ) : (
        <main className="ps-workspace-edit-main" aria-label="編集">
          <PageSubmissionEditPanel
            document={document}
            onChange={setDocument}
            turnstileRef={turnstileRef}
          />
        </main>
      )}

      {message && <p className="ps-toast">{message}</p>}

      <footer className="ps-workspace-foot">
        <TurnstileWidget ref={turnstileRef} />
      </footer>

      <PageSubmissionSubmitDialog
        open={submitOpen}
        submitting={submitting}
        onClose={() => !submitting && setSubmitOpen(false)}
        onSubmit={(name, email) => void handleSubmitWithContact(name, email)}
      />
    </div>
  );
}