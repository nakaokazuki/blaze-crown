import { DEFAULT_FORMATION_SIDE_LABEL } from '../shared/deckDefaults';
import {
  buildFormationFromChipPlacements,
  deriveChipFormationSlots,
  FORMATION_SLOT_OPTIONS,
} from '../shared/formationSlots';
import type {
  PageSubmissionChipFormationSlot,
  PageSubmissionFormationGrid,
} from '../shared/types';
import { characterDisplayName, useCharactersCatalog } from './CharactersCatalog';
import { characterPagePath, characterThumbSrc } from './characterLinks';

type ViewProps = {
  formation: PageSubmissionFormationGrid;
  chipSlugs: string[];
  sideLabel?: string;
};

export function CharacterDeckView({
  formation,
  chipSlugs,
  sideLabel = DEFAULT_FORMATION_SIDE_LABEL,
}: ViewProps) {
  const catalog = useCharactersCatalog();

  return (
    <div className="wiki-starter-deck-layout not-prose">
      <figure className="wiki-formation-wrap">
        <div
          className="wiki-formation-grid wiki-formation-grid--with-side"
          role="img"
          aria-label={`編成陣形（3×3・右が${sideLabel}）`}
        >
          <div className="wiki-formation-board wiki-formation-board--rect">
            {formation.flatMap((row, rowIndex) =>
              row.map((slug, colIndex) => {
                const name = characterDisplayName(slug, catalog);
                const filled = Boolean(slug);
                const href = slug ? characterPagePath(slug) : undefined;
                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`wiki-formation-cell${filled ? ' wiki-formation-cell--filled' : ''}`}
                    aria-label={filled ? name : '空きマス'}
                  >
                    {filled && href ? (
                      <a href={href} className="wiki-formation-char-link">
                        {name}
                      </a>
                    ) : filled ? (
                      <span className="wiki-formation-char">{name}</span>
                    ) : null}
                  </div>
                );
              }),
            )}
          </div>
          <span className="wiki-formation-side-label">{sideLabel}</span>
        </div>
      </figure>
      <ul className="wiki-starter-deck-chips" aria-label="おすすめキャラ">
        {chipSlugs.map((slug, index) => {
          const name = characterDisplayName(slug, catalog);
          const char = catalog.find((c) => c.slug === slug);
          return (
            <li key={`${index}-${slug}`}>
              <a href={characterPagePath(slug)} className="wiki-tier-char-chip">
                <div className="wiki-tier-char-chip-portrait">
                  {char?.roleType && (
                    <span className="wiki-char-portrait-type-badge">{char.roleType}</span>
                  )}
                  <img
                    src={characterThumbSrc(slug)}
                    alt=""
                    width={88}
                    height={88}
                    className="wiki-tier-char-chip-img"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <span className="wiki-tier-char-chip-name">{name}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type DeckPatch = {
  chipSlugs: string[];
  chipFormationSlots: PageSubmissionChipFormationSlot[];
  formation: PageSubmissionFormationGrid;
};

type ControlsProps = {
  chipSlugs: string[];
  chipFormationSlots: PageSubmissionChipFormationSlot[];
  onChange: (patch: DeckPatch) => void;
};

export function CharacterDeckControls({
  chipSlugs,
  chipFormationSlots,
  onChange,
}: ControlsProps) {
  const catalog = useCharactersCatalog();

  function commit(slugs: string[], slots: PageSubmissionChipFormationSlot[]) {
    onChange({
      chipSlugs: slugs,
      chipFormationSlots: slots,
      formation: buildFormationFromChipPlacements(slugs, slots),
    });
  }

  function setChip(index: number, slug: string) {
    if (chipSlugs.some((s, i) => i !== index && s === slug)) return;
    const slugs = [...chipSlugs];
    slugs[index] = slug;
    commit(slugs, chipFormationSlots);
  }

  function setSlot(index: number, slot: PageSubmissionChipFormationSlot) {
    if (slot && chipFormationSlots.some((s, i) => i !== index && s === slot)) return;
    const slots = [...chipFormationSlots];
    slots[index] = slot;
    commit(chipSlugs, slots);
  }

  function removeChip(index: number) {
    if (chipSlugs.length <= 1) return;
    commit(
      chipSlugs.filter((_, i) => i !== index),
      chipFormationSlots.filter((_, i) => i !== index),
    );
  }

  return (
    <div className="ps-editable-deck-controls">
      <p className="ps-editable-deck-label">キャラカード（チップ）</p>
      <ul className="ps-editable-deck-chip-list">
        {chipSlugs.map((slug, index) => {
          const takenSlugs = new Set(chipSlugs.filter((_, i) => i !== index));
          const takenSlots = new Set(
            chipFormationSlots.filter((s, i) => i !== index && s != null),
          );
          return (
            <li key={`${index}-${slug}`} className="ps-editable-deck-chip-row">
              <div className="ps-editable-deck-chip-pair">
                <select
                  className="ps-editable-deck-char-select"
                  value={slug}
                  aria-label={`キャラ ${index + 1}`}
                  onChange={(e) => setChip(index, e.target.value)}
                >
                  {catalog.map((c) => (
                    <option key={c.slug} value={c.slug} disabled={takenSlugs.has(c.slug)}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  className="ps-editable-deck-slot-select"
                  value={chipFormationSlots[index] ?? ''}
                  aria-label={`キャラ ${index + 1} の陣形位置`}
                  onChange={(e) => {
                    const v = e.target.value;
                    setSlot(index, v ? (v as PageSubmissionChipFormationSlot) : null);
                  }}
                >
                  <option value="">チップのみ</option>
                  {FORMATION_SLOT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id} disabled={takenSlots.has(opt.id)}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                className="ps-btn ps-btn--ghost"
                disabled={chipSlugs.length <= 1}
                onClick={() => removeChip(index)}
              >
                削除
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function resolveChipFormationSlots(
  formation: PageSubmissionFormationGrid,
  chipSlugs: string[],
  stored?: PageSubmissionChipFormationSlot[],
): PageSubmissionChipFormationSlot[] {
  if (stored && stored.length === chipSlugs.length) return stored;
  return deriveChipFormationSlots(formation, chipSlugs);
}

type EditableProps = ViewProps & {
  chipFormationSlots?: PageSubmissionChipFormationSlot[];
  onChange: (patch: DeckPatch) => void;
};

export function EditableCharacterDeck({
  formation,
  chipSlugs,
  chipFormationSlots,
  sideLabel,
  onChange,
}: EditableProps) {
  const slots = resolveChipFormationSlots(formation, chipSlugs, chipFormationSlots);

  return (
    <div className="ps-editable-deck">
      <CharacterDeckView formation={formation} chipSlugs={chipSlugs} sideLabel={sideLabel} />
      <CharacterDeckControls chipSlugs={chipSlugs} chipFormationSlots={slots} onChange={onChange} />
    </div>
  );
}