import type { RefObject } from 'react';
import type { TurnstileHandle } from './TurnstileWidget';

const siteKey = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY as string | undefined;

export function requireTurnstileToken(ref: RefObject<TurnstileHandle | null>): string | undefined {
  if (!siteKey) return undefined;
  const token = ref.current?.getToken();
  if (!token) {
    throw new Error('認証を完了してください（画面下部のチェックボックス）');
  }
  return token;
}

export function isTurnstileEnabled(): boolean {
  return Boolean(siteKey?.trim());
}