import { useEffect, useRef, useState } from 'react';
import type {
  PageSubmissionCharacterLite,
  PageSubmissionDocument,
  PageSubmissionSkillCatalogItem,
} from '../shared/types';
import { CharactersCatalogProvider } from './CharactersCatalog';
import { SkillCatalogProvider } from './SkillCatalog';
import { pageSubmissionDocumentSchema } from '../shared/validate';
import { submitPageSubmission } from './api';
import { createBlock } from './blockUtils';
import { EditableDocumentPreview } from './EditableDocumentPreview';
import { PageSubmissionRulesDialog } from './PageSubmissionRulesDialog';
import { PageSubmissionSubmitDialog } from './PageSubmissionSubmitDialog';
import { PreviewViewportSwitch, type PreviewViewport } from './PreviewViewportSwitch';
import { TurnstileWidget, type TurnstileHandle } from './TurnstileWidget';
import { isLocalWithoutPagesFunctions, LOCAL_API_SETUP_MESSAGE } from './localApi';
import { requireTurnstileToken } from './turnstileToken';

const defaultDocument = (): PageSubmissionDocument => ({
  title: '',
  blocks: [createBlock('h2'), createBlock('paragraph')],
});

type EditorProps = {
  characters: PageSubmissionCharacterLite[];
  skillCatalog: PageSubmissionSkillCatalogItem[];
};

export default function PageSubmissionEditorApp({ characters, skillCatalog }: EditorProps) {
  const [document, setDocument] = useState<PageSubmissionDocument>(defaultDocument);
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('mobile');
  const [rulesOpen, setRulesOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const turnstileRef = useRef<TurnstileHandle>(null);
  const [showLocalApiWarning, setShowLocalApiWarning] = useState(false);

  useEffect(() => {
    setShowLocalApiWarning(isLocalWithoutPagesFunctions());
  }, []);

  async function handleSubmitWithContact(name: string, email: string) {
    setMessage(null);

    const emptyImageSlot = document.blocks.some((b) => b.kind === 'image' && !b.imageUrl?.trim());
    const missingThumbnail = !document.thumbnailUrl?.trim();
    const missingTitle = !document.title?.trim();

    const parsed = pageSubmissionDocumentSchema.safeParse(document);
    if (!parsed.success) {
      setMessage(
        missingTitle || missingThumbnail
          ? 'タイトルとサムネイル画像は必須です。'
          : emptyImageSlot
            ? '画像枠が空のままです。画像をアップロードするか、その枠を削除してください。'
            : 'タイトル・サムネイルと本文を入力してください（空の見出し・本文がないか確認）。',
      );
      setSubmitOpen(false);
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
      turnstileRef.current?.reset();
    } catch (err) {
      const raw = err instanceof Error ? err.message : '送信に失敗しました';
      setMessage(
        raw.includes('expected pattern')
          ? '送信に失敗しました。メール形式と画面下の認証（Turnstile）を確認してください。'
          : raw,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <CharactersCatalogProvider characters={characters}>
      <SkillCatalogProvider skills={skillCatalog}>
        <div className="ps-workspace">
          <header className="ps-workspace-bar">
            <PreviewViewportSwitch value={previewViewport} onChange={setPreviewViewport} />
            <div className="ps-workspace-bar-end">
              <button type="button" className="ps-btn" onClick={() => setRulesOpen(true)}>
                掲載のルール
              </button>
              <button type="button" className="btn-primary" onClick={() => setSubmitOpen(true)}>
                提出する
              </button>
            </div>
          </header>

          <div className="ps-workspace-body ps-workspace-body--inline-edit">
            {showLocalApiWarning && (
              <p className="ps-local-api-warning" role="status">
                {LOCAL_API_SETUP_MESSAGE}
              </p>
            )}
            <p className="ps-workspace-lead">
              見た目のまま直接入力できます。「＋ 画像」で枠を追加し、枠をタップまたはドロップで載せられます。
            </p>
            <EditableDocumentPreview
              document={document}
              onChange={setDocument}
              viewport={previewViewport}
              turnstileRef={turnstileRef}
            />
          </div>

          {message && <p className="ps-toast">{message}</p>}

          <footer className="ps-workspace-foot">
            <TurnstileWidget ref={turnstileRef} />
          </footer>

          <PageSubmissionRulesDialog open={rulesOpen} onClose={() => setRulesOpen(false)} />

          <PageSubmissionSubmitDialog
            open={submitOpen}
            submitting={submitting}
            onClose={() => !submitting && setSubmitOpen(false)}
            onSubmit={(name, email) => void handleSubmitWithContact(name, email)}
          />
        </div>
      </SkillCatalogProvider>
    </CharactersCatalogProvider>
  );
}