import type { Session, User } from '@supabase/supabase-js';

export const SITE_USERNAME_META_KEY = 'site_username';

const USERNAME_MAX = 32;
const USERNAME_MIN = 1;

export function getSiteUsername(user: User | null | undefined): string {
  if (!user) return '';
  const raw = user.user_metadata[SITE_USERNAME_META_KEY];
  return typeof raw === 'string' ? raw.trim() : '';
}

export function needsSiteUsername(session: Session | null): boolean {
  if (!session) return false;
  return getSiteUsername(session.user).length < USERNAME_MIN;
}

export function validateSiteUsername(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length < USERNAME_MIN) return 'ユーザー名を入力してください。';
  if (trimmed.length > USERNAME_MAX) return `ユーザー名は${USERNAME_MAX}文字以内にしてください。`;
  if (/[\r\n\t]/.test(trimmed)) return '改行やタブは使えません。';
  return null;
}