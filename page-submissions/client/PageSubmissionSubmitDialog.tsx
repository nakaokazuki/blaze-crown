import { useState } from 'react';

const fieldClass =
  'mt-1 w-full rounded border border-[var(--g8-border,#ccc)] bg-white px-3 py-2 text-base text-[var(--g8-text,#222)] sm:text-sm';

type Props = {
  open: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (name: string, email: string) => void;
};

function isLikelyEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function PageSubmissionSubmitDialog({ open, submitting, onClose, onSubmit }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setFormError('お名前を入力してください。');
      return;
    }
    if (!trimmedEmail) {
      setFormError('メールアドレスを入力してください。');
      return;
    }
    if (!isLikelyEmail(trimmedEmail)) {
      setFormError('メールアドレスの形式を確認してください（例: name@example.com）。');
      return;
    }

    onSubmit(trimmedName, trimmedEmail);
  }

  return (
    <div className="ps-dialog-backdrop" role="presentation" onClick={onClose}>
      <div
        className="ps-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ps-submit-dialog-title"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
      >
        <h2 id="ps-submit-dialog-title" className="ps-dialog-title">
          運営に提出
        </h2>
        <p className="ps-dialog-lead">連絡先を入力して送信してください。</p>
        <form noValidate onSubmit={(e) => void handleSubmit(e)} className="ps-dialog-form">
          <label className="ps-label">
            お名前
            <input
              className={fieldClass}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setFormError(null);
              }}
              maxLength={64}
              autoComplete="name"
              autoFocus
            />
          </label>
          <label className="ps-label">
            連絡先メール
            <input
              type="text"
              inputMode="email"
              autoComplete="email"
              className={fieldClass}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setFormError(null);
              }}
              maxLength={254}
              placeholder="name@example.com"
            />
          </label>
          {formError && <p className="ps-error m-0 text-sm">{formError}</p>}
          <div className="ps-dialog-actions">
            <button type="button" className="ps-btn" disabled={submitting} onClick={onClose}>
              キャンセル
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? '送信中…' : '送信する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}