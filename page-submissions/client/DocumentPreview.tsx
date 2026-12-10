import type { PageSubmissionDocument } from '../shared/types';
import type { PreviewViewport } from './PreviewViewportSwitch';

type Props = {
  document: PageSubmissionDocument;
  viewport?: PreviewViewport;
  className?: string;
};

export function DocumentPreview({ document, viewport = 'desktop', className = '' }: Props) {
  return (
    <div className={`ps-preview-frame ps-preview-frame--${viewport}`}>
    <article className={`ps-preview-panel ${className}`.trim()}>
      <h1 className="ps-preview-title">{document.title || '（無題）'}</h1>
      {document.blocks.map((block) => {
        if (block.kind === 'h2') {
          return (
            <h2 key={block.id} className="ps-preview-h2">
              {block.text}
            </h2>
          );
        }
        if (block.kind === 'h3') {
          return (
            <h3 key={block.id} className="ps-preview-h3">
              {block.text}
            </h3>
          );
        }
        if (block.kind === 'paragraph') {
          return (
            <p key={block.id} className="ps-preview-p">
              {block.text}
            </p>
          );
        }
        if (block.kind === 'image' && block.imageUrl) {
          return (
            <figure key={block.id} className="ps-preview-figure">
              <img
                src={block.imageUrl}
                alt={block.imageAlt ?? ''}
                className="ps-preview-img"
                loading="lazy"
                decoding="async"
              />
              {block.imageAlt && <figcaption className="ps-preview-caption">{block.imageAlt}</figcaption>}
            </figure>
          );
        }
        return null;
      })}
    </article>
    </div>
  );
}