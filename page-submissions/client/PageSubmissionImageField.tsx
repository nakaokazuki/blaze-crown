import { useRef, useState, type RefObject } from 'react';
import { uploadPageSubmissionImage } from './api';
import type { TurnstileHandle } from './TurnstileWidget';
import { requireTurnstileToken } from './turnstileToken';

const fieldClass =
  'mt-1 w-full rounded border border-[var(--g8-border,#ccc)] bg-white px-3 py-2 text-base text-[var(--g8-text,#222)] sm:text-sm';

type Props = {
  imageUrl: string;
  imageAlt: string;
  turnstileRef: RefObject<TurnstileHandle | null>;
  onChange: (patch: { imageUrl?: string; imageAlt?: string }) => void;
};

export function PageSubmissionImageField({ imageUrl, imageAlt, turnstileRef, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function onFileSelected(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const turnstile_token = requireTurnstileToken(turnstileRef);
      const { url } = await uploadPageSubmissionImage(file, turnstile_token);
      onChange({ imageUrl: url });
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'アップロードに失敗しました');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="ps-image-field">
      <label className="ps-label">
        画像ファイル
        <input
          ref={inputRef}
          type="file"
          className="mt-1 block w-full text-sm"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading}
          onChange={(e) => void onFileSelected(e.target.files?.[0])}
        />
      </label>
      <p className="ps-image-field-hint">JPEG / PNG / WebP・5MB まで</p>
      {uploading && <p className="ps-muted">アップロード中…</p>}
      {uploadError && <p className="ps-error m-0 text-xs">{uploadError}</p>}

      {imageUrl && (
        <div className="ps-image-field-preview">
          <img src={imageUrl} alt="" className="ps-image-field-thumb" />
          <button type="button" className="ps-btn ps-btn--ghost" onClick={() => onChange({ imageUrl: '' })}>
            画像を削除
          </button>
        </div>
      )}

      <label className="ps-label">
        または 画像 URL（https）
        <input
          className={fieldClass}
          value={imageUrl}
          onChange={(e) => onChange({ imageUrl: e.target.value })}
          placeholder="https://example.com/image.webp"
        />
      </label>
      <label className="ps-label">
        代替テキスト（任意）
        <input
          className={fieldClass}
          value={imageAlt}
          onChange={(e) => onChange({ imageAlt: e.target.value })}
          maxLength={200}
        />
      </label>
    </div>
  );
}