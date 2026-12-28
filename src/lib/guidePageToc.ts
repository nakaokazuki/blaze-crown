import GithubSlugger from 'github-slugger';
import type { InPageTocItem } from '../components/layout/WikiInPageToc.astro';

type FoundHeading = {
  index: number;
  depth: number;
  text: string;
  explicitId?: string;
};

/** 各キャラの入手方法 — CharacterAcquisitionGrid の h2 と対応 */
const CHARACTER_ACQUISITION_SECTIONS: { label: string; id: string }[] = [
  { label: '初期配布', id: 'char-get-initial' },
  { label: 'クラウンロード', id: 'char-get-crown-road' },
  { label: 'ミッション', id: 'char-get-mission' },
  { label: 'シーズンパス', id: 'char-get-season-pass' },
  { label: '先行パック', id: 'char-get-early-pack' },
];

export function getCharacterAcquisitionSectionId(title: string): string | undefined {
  return CHARACTER_ACQUISITION_SECTIONS.find((section) => section.label === title)?.id;
}

/** 攻略 slug に応じた目次（コンポーネント内見出しを含む記事はここで拡張） */
export function getGuideInPageToc(slug: string, body: string): InPageTocItem[] {
  if (slug === 'character-acquisition-guide') {
    const gridItems = CHARACTER_ACQUISITION_SECTIONS.map(({ label, id }) => ({
      label,
      href: `#${id}`,
    }));
    return [...gridItems, ...buildMdxPageToc(body)];
  }
  return buildMdxPageToc(body);
}

/** MDX 本文の h2 から、キャラページと同じ形式の目次を作る */
export function buildMdxPageToc(body: string): InPageTocItem[] {
  const headings = collectHeadings(body);
  const slugger = new GithubSlugger();
  const items: InPageTocItem[] = [];

  for (const heading of headings) {
    const id = heading.explicitId
      ? rememberId(slugger, heading.explicitId)
      : slugger.slug(heading.text);
    if (heading.depth !== 2 || !heading.text || !id) continue;
    items.push({ label: heading.text, href: `#${id}` });
  }

  return items;
}

function rememberId(slugger: GithubSlugger, id: string): string {
  if (!Object.prototype.hasOwnProperty.call(slugger.occurrences, id)) {
    slugger.occurrences[id] = 0;
  }
  return id;
}

function collectHeadings(body: string): FoundHeading[] {
  const found: FoundHeading[] = [];
  const masked = maskFencedCode(body);

  const markdown = /^(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$/gm;
  for (const match of masked.matchAll(markdown)) {
    const text = plainHeadingText(match[2] ?? '');
    if (!text) continue;
    found.push({
      index: match.index ?? 0,
      depth: match[1]?.length ?? 0,
      text,
    });
  }

  const html = /<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/gi;
  for (const match of masked.matchAll(html)) {
    const attrs = match[2] ?? '';
    const idMatch = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
    const text = plainHeadingText(match[3] ?? '');
    if (!text && !idMatch) continue;
    found.push({
      index: match.index ?? 0,
      depth: Number(match[1]),
      text: text || idMatch?.[1] || '',
      explicitId: idMatch?.[1],
    });
  }

  found.sort((a, b) => a.index - b.index);
  return found;
}

function maskFencedCode(body: string): string {
  return body.replace(/```[\s\S]*?```/g, (block) => ' '.repeat(block.length));
}

function plainHeadingText(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
