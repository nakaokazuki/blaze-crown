import fs from 'node:fs';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';

export type SiteOperatorAchievement = {
  event: string;
  result: string;
  date?: string;
  dateLabel?: string;
  detail?: string;
  href?: string;
};

export type SiteOperatorProfile = {
  displayName: string;
  iconSrc?: string;
  xHandle?: string;
  xUrl?: string;
  achievements: SiteOperatorAchievement[];
};

type AchievementRaw = {
  event?: string;
  result?: string;
  date?: string;
  dateLabel?: string;
  detail?: string;
  href?: string;
  text?: string;
};

export function formatAchievementDate(
  date?: string,
  dateLabel?: string,
): string | undefined {
  const label = dateLabel?.trim();
  if (label) return label;
  const iso = date?.trim();
  if (!iso) return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const [, y, m, d] = match;
  return `${y}.${m}.${d}`;
}

function normalizeAchievement(raw: AchievementRaw): SiteOperatorAchievement | null {
  let event = raw.event?.trim() ?? '';
  let result = raw.result?.trim() ?? '';
  if (!event && !result && raw.text?.trim()) {
    const parts = raw.text.trim().split(/\s+/u);
    if (parts.length >= 2) {
      result = parts.pop() ?? '';
      event = parts.join(' ');
    } else {
      event = raw.text.trim();
      result = '';
    }
  }
  if (!event || !result) return null;
  return {
    event,
    result,
    date: raw.date?.trim() || undefined,
    dateLabel: raw.dateLabel?.trim() || undefined,
    detail: raw.detail?.trim() || undefined,
    href: raw.href?.trim() || undefined,
  };
}

export function loadSiteOperator(): SiteOperatorProfile {
  const file = path.join(process.cwd(), 'content', 'site', 'operator.yaml');
  const raw = fs.readFileSync(file, 'utf-8');
  const data = loadYaml(raw) as Partial<SiteOperatorProfile> & {
    achievements?: AchievementRaw[];
  };
  const achievements = Array.isArray(data.achievements)
    ? data.achievements
        .map((item) => normalizeAchievement(item))
        .filter((item): item is SiteOperatorAchievement => item !== null)
    : [];
  return {
    displayName: data.displayName?.trim() || '運営者',
    iconSrc: data.iconSrc?.trim() || undefined,
    xHandle: data.xHandle?.trim() || undefined,
    xUrl: data.xUrl?.trim() || undefined,
    achievements,
  };
}