const RULES = ['独自性', '正確性', '読みやすさ', '情報の鮮度', '信頼性'] as const;

type Props = {
  open: boolean;
  onClose: () => void;
};

export function PageSubmissionRulesDialog({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div className="ps-dialog-backdrop" role="presentation" onClick={onClose}>
      <div
        className="ps-dialog ps-rules-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ps-rules-dialog-title"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
      >
        <h2 id="ps-rules-dialog-title" className="ps-dialog-title">
          掲載のルール
        </h2>

        <p className="ps-rules-dialog-text">
          提出された記事は以下のルールを元に判定し、掲載の可否を判定します。
        </p>

        <ul className="ps-rules-dialog-list">
          {RULES.map((title) => (
            <li key={title}>{title}</li>
          ))}
        </ul>

        <p className="ps-rules-dialog-text">
          判定結果は提出時に記入いただいた連絡先メールに3日以内に送らせていただきます。
        </p>

        <div className="ps-dialog-actions">
          <button type="button" className="ps-btn" onClick={onClose}>
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}