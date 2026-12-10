import type { PageSubmissionDocument, PageSubmissionRow, PageSubmissionStatus } from '../shared/types';
import { apiUnavailableMessage } from './localApi';

export const PAGE_SUBMISSIONS_API = '/api/page-submissions';
export const PAGE_SUBMISSIONS_UPLOAD_API = '/api/page-submissions/upload';

type ApiErrorBody = { error?: string; message?: string };

async function readResponseJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text.trim()) {
    throw new Error(apiUnavailableMessage(res.status || 404));
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error(apiUnavailableMessage(res.status));
  }
}

export async function uploadPageSubmissionImage(
  file: File,
  turnstile_token?: string,
): Promise<{ url: string }> {
  const fd = new FormData();
  fd.append('image', file);
  if (turnstile_token) fd.append('turnstile_token', turnstile_token);

  const res = await fetch(PAGE_SUBMISSIONS_UPLOAD_API, {
    method: 'POST',
    body: fd,
  });
  const data = (await readResponseJson(res)) as { ok?: boolean; url?: string } & ApiErrorBody;
  if (!res.ok || !data.url) {
    throw new Error(data.error ?? data.message ?? 'アップロードに失敗しました');
  }
  return { url: data.url };
}

export async function submitPageSubmission(payload: {
  submitter_name: string;
  submitter_email: string;
  document: PageSubmissionDocument;
  turnstile_token?: string;
}): Promise<{ ok: boolean; message?: string; id?: string }> {
  const res = await fetch(PAGE_SUBMISSIONS_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await readResponseJson(res)) as {
    ok?: boolean;
    message?: string;
    id?: string;
  } & ApiErrorBody;
  if (!res.ok) throw new Error(data.error ?? data.message ?? '送信に失敗しました');
  return data;
}

export async function fetchPageSubmissions(
  accessToken: string,
  status?: PageSubmissionStatus | 'all',
): Promise<PageSubmissionRow[]> {
  const q = status && status !== 'all' ? `?status=${status}` : '';
  const res = await fetch(`${PAGE_SUBMISSIONS_API}${q}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = (await readResponseJson(res)) as { submissions?: PageSubmissionRow[] } & ApiErrorBody;
  if (!res.ok) throw new Error(data.error ?? '取得に失敗しました');
  return data.submissions ?? [];
}

export async function fetchPageSubmission(
  accessToken: string,
  id: string,
): Promise<PageSubmissionRow> {
  const res = await fetch(`${PAGE_SUBMISSIONS_API}/${id}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = (await readResponseJson(res)) as { submission?: PageSubmissionRow } & ApiErrorBody;
  if (!res.ok) throw new Error(data.error ?? '取得に失敗しました');
  if (!data.submission) throw new Error('not found');
  return data.submission;
}

export async function patchPageSubmission(
  accessToken: string,
  id: string,
  body: { status?: PageSubmissionStatus; reviewer_note?: string | null },
): Promise<PageSubmissionRow> {
  const res = await fetch(`${PAGE_SUBMISSIONS_API}/${id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = (await readResponseJson(res)) as { submission?: PageSubmissionRow } & ApiErrorBody;
  if (!res.ok) throw new Error(data.error ?? '更新に失敗しました');
  if (!data.submission) throw new Error('update failed');
  return data.submission;
}