import { useCallback, useEffect, useState } from 'react';
import { useEventSession } from '../events/useEventSession';
import { fetchAdminSiteUsers, formatLastSignIn, type AdminSiteUserRow } from '../../lib/adminSiteUsersApi';

export default function AdminSiteUsersApp() {
  const { session, accessToken, loading: authLoading, signInWithGoogle, supabase } = useEventSession();
  const [rows, setRows] = useState<AdminSiteUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) {
      setRows([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setRows(await fetchAdminSiteUsers(accessToken));
    } catch (e) {
      setError(e instanceof Error ? e.message : '読み込みに失敗しました');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (!authLoading) void load();
  }, [authLoading, load]);

  if (!supabase) {
    return (
      <p className="text-sm text-[#666]">Supabase が未設定のため、このページは利用できません。</p>
    );
  }

  if (authLoading) {
    return <p className="text-sm text-[#666]">読み込み中…</p>;
  }

  if (!session || !accessToken) {
    return (
      <div className="content-panel max-w-lg p-6">
        <p className="mb-4 text-sm text-[#666]">運営者向けページです。Google でログインしてください。</p>
        <button
          type="button"
          className="game-header-auth-btn game-header-auth-btn--login"
          onClick={() => void signInWithGoogle()}
        >
          ログイン
        </button>
      </div>
    );
  }

  return (
    <div className="content-panel admin-site-users-panel">
      <div className="admin-site-users-head">
        <h1 className="page-title m-0">ログインユーザー一覧</h1>
        <button type="button" className="game-header-profile-btn" onClick={() => void load()} disabled={loading}>
          再読み込み
        </button>
      </div>
      <p className="admin-site-users-lead">
        Google で一度以上ログインしたアカウント（最大 1000 件）。アクセスは <code>EVENT_ADMIN_EMAILS</code>{' '}
        に登録された運営者のみ。
      </p>
      {error && <p className="admin-site-users-error">{error}</p>}
      {loading && !error && <p className="text-sm text-[#666]">一覧を取得中…</p>}
      {!loading && !error && rows.length === 0 && (
        <p className="text-sm text-[#666]">該当ユーザーはいません。</p>
      )}
      {!loading && rows.length > 0 && (
        <div className="admin-site-users-table-wrap">
          <table className="admin-site-users-table">
            <thead>
              <tr>
                <th scope="col">メールアドレス</th>
                <th scope="col">ユーザー名</th>
                <th scope="col">最終ログイン</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.email || '—'}</td>
                  <td>{row.site_username || '（未設定）'}</td>
                  <td>{formatLastSignIn(row.last_sign_in_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}