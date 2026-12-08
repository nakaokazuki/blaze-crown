import { useEventSession } from '../events/useEventSession';

export default function AccountApp() {
  const { session, loading, signInWithGoogle, signOut, supabase } = useEventSession();

  if (!supabase) {
    return (
      <div className="content-panel mx-auto max-w-lg p-6">
        <p>ログイン機能は現在利用できません（Supabase の環境変数を確認してください）。</p>
      </div>
    );
  }

  if (loading) {
    return <p className="text-sm text-[#666]">読み込み中…</p>;
  }

  if (!session) {
    return (
      <div className="content-panel mx-auto max-w-lg p-6">
        <h1 className="page-title mb-3">アカウント</h1>
        <p className="mb-4 text-sm leading-relaxed text-[#666]">
          Google アカウントでログインすると、今後追加される会員向け機能などで同一のアカウントを利用できます。
        </p>
        <button
          type="button"
          className="game-header-util-link game-header-util-link--auth inline-block"
          onClick={() => void signInWithGoogle()}
        >
          Google でログイン
        </button>
      </div>
    );
  }

  const meta = session.user.user_metadata as { full_name?: string; avatar_url?: string } | undefined;
  const name = meta?.full_name?.trim() || '（名前未設定）';
  const email = session.user.email ?? '（メールなし）';

  return (
    <div className="content-panel mx-auto max-w-lg p-6">
      <h1 className="page-title mb-4">プロフィール</h1>
      <div className="mb-6 flex items-center gap-4">
        {meta?.avatar_url ? (
          <img
            src={meta.avatar_url}
            alt=""
            width={72}
            height={72}
            className="size-[4.5rem] rounded-full border border-[var(--g8-border)] object-cover"
          />
        ) : (
          <span
            className="flex size-[4.5rem] items-center justify-center rounded-full border border-[var(--g8-border)] bg-[#f5f5f5] text-xl font-bold text-[#666]"
            aria-hidden
          >
            {name.slice(0, 1)}
          </span>
        )}
        <div>
          <p className="m-0 text-lg font-bold text-[var(--g8-text)]">{name}</p>
          <p className="m-0 mt-1 text-sm text-[#666]">{email}</p>
        </div>
      </div>
      <button
        type="button"
        className="rounded border border-[var(--g8-border)] bg-white px-4 py-2 text-sm font-bold text-[var(--g8-text)] hover:bg-[#fafafa]"
        onClick={() => void signOut()}
      >
        ログアウト
      </button>
    </div>
  );
}