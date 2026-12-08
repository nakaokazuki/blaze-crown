import { useEventSession } from '../events/useEventSession';

import type { Session } from '@supabase/supabase-js';

function profileLabel(session: Session): string {
  const meta = session.user.user_metadata as { full_name?: string } | undefined;
  return meta?.full_name?.trim() || session.user.email?.split('@')[0] || 'プロフィール';
}

export default function HeaderAuth() {
  const { session, loading, signInWithGoogle, supabase } = useEventSession();

  if (!supabase) {
    return null;
  }

  if (loading) {
    return <span className="game-header-auth-status">…</span>;
  }

  if (!session) {
    return (
      <button
        type="button"
        className="game-header-util-link game-header-util-link--auth"
        onClick={() => void signInWithGoogle()}
      >
        ログイン
      </button>
    );
  }

  const avatarUrl = (session.user.user_metadata as { avatar_url?: string } | undefined)?.avatar_url;
  const label = profileLabel(session);

  return (
    <a href="/account/" className="game-header-profile-link">
      {avatarUrl ? (
        <img src={avatarUrl} alt="" width={28} height={28} className="game-header-profile-avatar" />
      ) : (
        <span className="game-header-profile-avatar game-header-profile-avatar--fallback" aria-hidden>
          {label.slice(0, 1).toUpperCase()}
        </span>
      )}
      <span className="game-header-profile-text">プロフィール</span>
    </a>
  );
}