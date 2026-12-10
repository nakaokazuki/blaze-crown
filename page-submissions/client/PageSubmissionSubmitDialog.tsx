import { useState } from 'react';

const fieldClass =
  'mt-1 w-full rounded border border-[var(--g8-border,#ccc)] bg-white px-3 py-2 text-base text-[var(--g8-text,#222)] sm:text-sm';

type Props = {
  open: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (name: string, email: string) => void;
};

export function PageSubmissionSubmitDialog({ open, submitting, onClose, onSubmit }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(name.trim(), email.trim());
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
        <form onSubmit={(e) => void handleSubmit(e)} className="ps-dialog-form">
          <label className="ps-label">
            お名前
            <input
              className={fieldClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={64}
              required
              autoFocus
            />
          </label>
          <label className="ps-label">
            連絡先メール
            <input
              type="email"
              className={fieldClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              required
            />
          </label>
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