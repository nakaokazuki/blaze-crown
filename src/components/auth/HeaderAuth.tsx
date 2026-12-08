import { useEffect, useId, useRef, useState } from 'react';
import { useEventSession } from '../events/useEventSession';
import { needsSiteUsername } from '../../lib/auth/siteUsername';
import ProfilePanel from './ProfilePanel';

function ProfileIcon() {
  return (
    <svg className="game-header-auth-icon" viewBox="0 0 24 24" focusable="false" aria-hidden>
      <path
        fill="currentColor"
        d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
      />
    </svg>
  );
}

export default function HeaderAuth() {
  const { session, loading, signInWithGoogle, supabase } = useEventSession();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const autoOpenedRef = useRef(false);

  useEffect(() => {
    if (!session || loading || autoOpenedRef.current) return;
    if (needsSiteUsername(session)) {
      setOpen(true);
      autoOpenedRef.current = true;
    }
  }, [session, loading]);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      const el = wrapRef.current;
      if (el && !el.contains(e.target as Node)) {
        if (session && needsSiteUsername(session)) return;
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && (!session || !needsSiteUsername(session))) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, session]);

  if (!supabase) {
    return null;
  }

  if (loading) {
    return (
      <span className="game-header-auth-status" aria-hidden>
        …
      </span>
    );
  }

  if (!session) {
    return (
      <button
        type="button"
        className="game-header-auth-btn game-header-auth-btn--login"
        onClick={() => void signInWithGoogle()}
      >
        ログイン
      </button>
    );
  }

  const mustSetUsername = needsSiteUsername(session);

  return (
    <div className="game-header-auth-wrap" ref={wrapRef}>
      <button
        type="button"
        className="game-header-auth-btn game-header-auth-btn--profile"
        aria-expanded={open}
        aria-controls={popoverId}
        onClick={() => setOpen((v) => !v)}
      >
        <ProfileIcon />
        <span>プロフィール</span>
      </button>
      {open && (
        <div id={popoverId} className="game-header-profile-popover">
          <ProfilePanel
            variant="popover"
            onClose={mustSetUsername ? undefined : () => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
}