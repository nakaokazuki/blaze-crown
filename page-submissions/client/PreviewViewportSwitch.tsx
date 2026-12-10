export type PreviewViewport = 'mobile' | 'desktop';

type Props = {
  value: PreviewViewport;
  onChange: (value: PreviewViewport) => void;
};

export function PreviewViewportSwitch({ value, onChange }: Props) {
  return (
    <div className="ps-preview-viewport" role="tablist" aria-label="プレビューの画面サイズ">
      <button
        type="button"
        role="tab"
        aria-selected={value === 'mobile'}
        className={`ps-preview-viewport-btn${value === 'mobile' ? ' ps-preview-viewport-btn--active' : ''}`}
        onClick={() => onChange('mobile')}
      >
        スマホ
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === 'desktop'}
        className={`ps-preview-viewport-btn${value === 'desktop' ? ' ps-preview-viewport-btn--active' : ''}`}
        onClick={() => onChange('desktop')}
      >
        パソコン
      </button>
    </div>
  );
}