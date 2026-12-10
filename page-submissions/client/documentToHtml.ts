import { DEFAULT_FORMATION_SIDE_LABEL } from '../shared/deckDefaults';
import { normalizeTableBlock } from '../shared/normalizeTable';
import type {
  PageSubmissionBlock,
  PageSubmissionCharacterLite,
  PageSubmissionDocument,
  PageSubmissionFormationGrid,
} from '../shared/types';
import { characterPagePath, characterSkillHref, characterThumbSrc, skillImageSrc } from './characterLinks';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function displayCell(text: string): string {
  const t = text.trim();
  return t ? escapeHtml(t) : '　';
}

function characterName(slug: string | null | undefined, catalog: PageSubmissionCharacterLite[]): string {
  if (!slug) return '';
  return catalog.find((c) => c.slug === slug)?.name ?? slug;
}

function tableToHtml(block: PageSubmissionBlock): string {
  const { headers, rows, firstColumnIsRowHeader } = normalizeTableBlock(block);
  const head = headers.map((h) => `<th scope="col">${displayCell(h)}</th>`).join('');
  const body = rows
    .map((row) => {
      const cells = row.cells
        .map((cell, colIndex) => {
          if (firstColumnIsRowHeader && colIndex === 0) {
            return `<th scope="row">${displayCell(cell)}</th>`;
          }
          return `<td>${displayCell(cell)}</td>`;
        })
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('\n');
  return `<div class="wiki-table-scroll not-prose">
<table class="wiki-table wiki-recruit-table">
<thead><tr>${head}</tr></thead>
<tbody>
${body}
</tbody>
</table>
</div>`;
}

function formationToHtml(
  formation: PageSubmissionFormationGrid,
  chipSlugs: string[],
  sideLabel: string,
  catalog: PageSubmissionCharacterLite[],
): string {
  const cells = formation
    .flatMap((row) =>
      row.map((slug) => {
        const filled = Boolean(slug);
        const name = characterName(slug, catalog);
        const inner =
          filled && slug
            ? `<a href="${escapeHtml(characterPagePath(slug))}" class="wiki-formation-char-link">${escapeHtml(name)}</a>`
            : '';
        return `<div class="wiki-formation-cell${filled ? ' wiki-formation-cell--filled' : ''}" aria-label="${escapeHtml(
          filled ? name : '空きマス',
        )}">${inner}</div>`;
      }),
    )
    .join('\n');

  const chips = chipSlugs
    .map((slug) => {
      const name = characterName(slug, catalog);
      const role = catalog.find((c) => c.slug === slug)?.roleType;
      const badge = role
        ? `<span class="wiki-char-portrait-type-badge">${escapeHtml(role)}</span>`
        : '';
      return `<li>
<a href="${escapeHtml(characterPagePath(slug))}" class="wiki-tier-char-chip">
<div class="wiki-tier-char-chip-portrait">${badge}<img src="${escapeHtml(
        characterThumbSrc(slug),
      )}" alt="" width="88" height="88" class="wiki-tier-char-chip-img" loading="lazy" decoding="async" /></div>
<span class="wiki-tier-char-chip-name">${escapeHtml(name)}</span>
</a>
</li>`;
    })
    .join('\n');

  return `<div class="wiki-starter-deck-layout not-prose">
<figure class="wiki-formation-wrap">
<div class="wiki-formation-grid wiki-formation-grid--with-side" role="img" aria-label="編成陣形（3×3・右が${escapeHtml(sideLabel)}）">
<div class="wiki-formation-board wiki-formation-board--rect">
${cells}
</div>
<span class="wiki-formation-side-label">${escapeHtml(sideLabel)}</span>
</div>
</figure>
<ul class="wiki-starter-deck-chips" aria-label="おすすめキャラ">
${chips}
</ul>
</div>`;
}

function skillsToHtml(
  skills: NonNullable<PageSubmissionBlock['skills']>,
  catalog: PageSubmissionCharacterLite[],
): string {
  const items = skills
    .map((skill) => {
      const href = characterSkillHref(skill.characterSlug, skill.skillName);
      const imageSrc = skillImageSrc(skill.skillName);
      const label = skill.skillName.trim() || '（スキル名）';
      const charName = characterName(skill.characterSlug, catalog);
      const img = imageSrc
        ? `<img src="${escapeHtml(imageSrc)}" alt="" width="88" height="88" class="wiki-tier-char-chip-img" loading="lazy" decoding="async" />`
        : `<div class="wiki-tier-char-chip-img wiki-tier-char-chip-img--empty" aria-hidden="true"></div>`;
      return `<li>
<a href="${escapeHtml(href)}" class="wiki-tier-char-chip" aria-label="${escapeHtml(
        charName ? `${label}（${charName}）` : label,
      )}">
<div class="wiki-tier-char-chip-portrait">${img}</div>
<span class="wiki-tier-char-chip-name">${escapeHtml(label)}</span>
</a>
</li>`;
    })
    .join('\n');
  return `<ul class="wiki-guide-skill-chip-grid not-prose" aria-label="スキル例">
${items}
</ul>`;
}

function blockToHtml(block: PageSubmissionBlock, catalog: PageSubmissionCharacterLite[]): string {
  if (block.kind === 'h2') {
    return `<h2 class="ps-preview-h2">${escapeHtml(block.text ?? '')}</h2>`;
  }
  if (block.kind === 'h3') {
    return `<h3 class="ps-preview-h3">${escapeHtml(block.text ?? '')}</h3>`;
  }
  if (block.kind === 'paragraph') {
    return `<p class="ps-preview-p">${escapeHtml(block.text ?? '')}</p>`;
  }
  if (block.kind === 'image' && block.imageUrl) {
    const caption = block.imageAlt?.trim()
      ? `<figcaption class="ps-preview-caption">${escapeHtml(block.imageAlt)}</figcaption>`
      : '';
    return `<figure class="ps-preview-figure">
<img src="${escapeHtml(block.imageUrl)}" alt="${escapeHtml(block.imageAlt ?? '')}" class="ps-preview-img" loading="lazy" decoding="async" />
${caption}
</figure>`;
  }
  if (block.kind === 'table') {
    return `<div class="ps-preview-table-block">${tableToHtml(block)}</div>`;
  }
  if (block.kind === 'characterDeck' && block.formation && block.chipSlugs?.length) {
    return `<div class="ps-preview-deck-block">${formationToHtml(
      block.formation,
      block.chipSlugs,
      block.formationSideLabel ?? DEFAULT_FORMATION_SIDE_LABEL,
      catalog,
    )}</div>`;
  }
  if (block.kind === 'skillCards' && block.skills?.length) {
    return `<div class="ps-preview-skills-block">${skillsToHtml(block.skills, catalog)}</div>`;
  }
  return '';
}

/** 提出原稿をサイト掲載用の HTML 文字列に変換する */
export function pageSubmissionDocumentToHtml(
  document: PageSubmissionDocument,
  catalog: PageSubmissionCharacterLite[] = [],
): string {
  const parts: string[] = [];
  parts.push(`<h1 class="ps-preview-title">${escapeHtml(document.title || '（無題）')}</h1>`);

  if (document.thumbnailUrl) {
    const caption = document.thumbnailAlt?.trim()
      ? `<figcaption class="ps-preview-caption">${escapeHtml(document.thumbnailAlt)}</figcaption>`
      : '';
    parts.push(`<figure class="ps-preview-thumbnail-figure">
<img src="${escapeHtml(document.thumbnailUrl)}" alt="${escapeHtml(document.thumbnailAlt ?? '')}" class="ps-preview-thumbnail-img" loading="lazy" decoding="async" />
${caption}
</figure>`);
  }

  for (const block of document.blocks) {
    const html = blockToHtml(block, catalog);
    if (html) parts.push(html);
  }

  return parts.join('\n\n');
}
