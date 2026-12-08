export type AdminSiteUserRow = {
  id: string;
  email: string;
  site_username: string;
  last_sign_in_at: string | null;
};

const API_PATH = '/api/admin/site-users';

export async function fetchAdminSiteUsers(accessToken: string): Promise<AdminSiteUserRow[]> {
  const res = await fetch(API_PATH, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = (await res.json()) as { users?: AdminSiteUserRow[]; error?: string };
  if (!res.ok) {
    throw new Error(data.error ?? `読み込みに失敗しました（HTTP ${res.status}）`);
  }
  return data.users ?? [];
}

export function formatLastSignIn(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}