import type { PageSubmissionCharacterLite, PageSubmissionDocument } from '../shared/types';
import { DEFAULT_FORMATION_SIDE_LABEL } from '../shared/deckDefaults';
import { CharactersCatalogProvider } from './CharactersCatalog';
import type { PreviewViewport } from './PreviewViewportSwitch';
import { CharacterDeckView } from './SubmissionCharacterDeck';
import { SkillCardsView } from './SubmissionSkillCards';
import { SubmissionTableView } from './SubmissionTable';

type Props = {
  document: PageSubmissionDocument;
  viewport?: PreviewViewport;
  className?: string;
  characters?: PageSubmissionCharacterLite[];
};

export function DocumentPreview({
  document,
  viewport = 'desktop',
  className = '',
  characters = [],
}: Props) {
  return (
    <CharactersCatalogProvider characters={characters}>
      <div className={`ps-preview-frame ps-preview-frame--${viewport}`}>
        <article className={`ps-preview-panel ${className}`.trim()}>
          <h1 className="ps-preview-title">{document.title || '（無題）'}</h1>
          {document.thumbnailUrl ? (
            <figure className="ps-preview-thumbnail-figure">
              <img
                src={document.thumbnailUrl}
                alt={document.thumbnailAlt ?? ''}
                className="ps-preview-thumbnail-img"
                loading="lazy"
                decoding="async"
              />
              {document.thumbnailAlt ? (
                <figcaption className="ps-preview-caption">{document.thumbnailAlt}</figcaption>
              ) : null}
            </figure>
          ) : null}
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
            if (block.kind === 'table') {
              return (
                <div key={block.id} className="ps-preview-table-block">
                  <SubmissionTableView block={block} />
                </div>
              );
            }
            if (block.kind === 'characterDeck' && block.formation && block.chipSlugs?.length) {
              return (
                <div key={block.id} className="ps-preview-deck-block">
                  <CharacterDeckView
                    formation={block.formation}
                    chipSlugs={block.chipSlugs}
                    sideLabel={block.formationSideLabel ?? DEFAULT_FORMATION_SIDE_LABEL}
                  />
                </div>
              );
            }
            if (block.kind === 'skillCards' && block.skills?.length) {
              return (
                <div key={block.id} className="ps-preview-skills-block">
                  <SkillCardsView skills={block.skills} />
                </div>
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
                  {block.imageAlt && (
                    <figcaption className="ps-preview-caption">{block.imageAlt}</figcaption>
                  )}
                </figure>
              );
            }
            return null;
          })}
        </article>
      </div>
    </CharactersCatalogProvider>
  );
}