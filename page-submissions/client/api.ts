import type { PageSubmissionDocument, PageSubmissionRow, PageSubmissionStatus } from '../shared/types';

export const PAGE_SUBMISSIONS_API = '/api/page-submissions';
export const PAGE_SUBMISSIONS_UPLOAD_API = '/api/page-submissions/upload';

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
  const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error ?? 'アップロードに失敗しました');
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
  const data = (await res.json()) as { ok?: boolean; message?: string; id?: string; error?: string };
  if (!res.ok) throw new Error(data.error ?? '送信に失敗しました');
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
  const data = (await res.json()) as { submissions?: PageSubmissionRow[]; error?: string };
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
  const data = (await res.json()) as { submission?: PageSubmissionRow; error?: string };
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
  const data = (await res.json()) as { submission?: PageSubmissionRow; error?: string };
  if (!res.ok) throw new Error(data.error ?? '更新に失敗しました');
  if (!data.submission) throw new Error('update failed');
  return data.submission;
}