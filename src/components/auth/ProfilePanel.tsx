import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  getSiteUsername,
  needsSiteUsername,
  validateSiteUsername,
  SITE_USERNAME_META_KEY,
} from '../../lib/auth/siteUsername';
import { useEventSession } from '../events/useEventSession';

type Props = {
  variant?: 'popover' | 'page';
  onSaved?: () => void;
  onClose?: () => void;
};

export default function ProfilePanel({ variant = 'popover', onSaved, onClose }: Props) {
  const { session, loading, signInWithGoogle, signOut, supabase } = useEventSession();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const syncDraft = useCallback((s: Session | null) => {
    setDraft(getSiteUsername(s?.user ?? null));
  }, []);

  useEffect(() => {
    if (session) {
      syncDraft(session);
      if (needsSiteUsername(session)) {
        setEditing(true);
      }
    }
  }, [session, syncDraft]);

  if (!supabase) {
    return (
      <p className="game-header-profile-panel-muted">ログイン機能は現在利用できません。</p>
    );
  }

  if (loading) {
    return <p className="game-header-profile-panel-muted">読み込み中…</p>;
  }

  if (!session) {
    return (
      <div className="game-header-profile-panel-stack">
        <p className="game-header-profile-panel-muted">
          Google アカウントでログインしてください。
        </p>
        <button
          type="button"
          className="game-header-auth-btn game-header-auth-btn--login w-full"
          onClick={() => void signInWithGoogle()}
        >
          ログイン
        </button>
      </div>
    );
  }

  const email = session.user.email ?? '（メールなし）';
  const username = getSiteUsername(session.user);
  const requireUsername = needsSiteUsername(session);

  async function saveUsername() {
    if (!supabase) return;
    const err = validateSiteUsername(draft);
    if (err) {
      setMessage(err);
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const trimmed = draft.trim();
      const { error } = await supabase.auth.updateUser({
        data: { [SITE_USERNAME_META_KEY]: trimmed },
      });
      if (error) throw error;
      setEditing(false);
      setMessage('保存しました。');
      onSaved?.();
      if (requireUsername) {
        onClose?.();
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : '保存に失敗しました。');
    } finally {
      setSaving(false);
    }
  }

  const rootClass =
    variant === 'page' ? 'game-header-profile-panel game-header-profile-panel--page' : 'game-header-profile-panel';

  return (
    <div className={rootClass} role={variant === 'popover' ? 'dialog' : undefined} aria-label="プロフィール">
      {variant === 'popover' && (
        <div className="game-header-profile-panel-head">
          <p className="game-header-profile-panel-title">プロフィール</p>
          {onClose && (
            <button
              type="button"
              className="game-header-profile-panel-close"
              onClick={onClose}
              aria-label="閉じる"
            >
              ×
            </button>
          )}
        </div>
      )}

      <div className="game-header-profile-fields">
        <p className="game-header-profile-line">
          <span className="game-header-profile-label">メールアドレス：</span>
          <span className="game-header-profile-value">{email}</span>
        </p>
        <p
          className={
            editing
              ? 'game-header-profile-line game-header-profile-line--edit'
              : 'game-header-profile-line'
          }
        >
          <span className="game-header-profile-label">ユーザー名：</span>
          {editing ? (
            <>
              <input
                type="text"
                className="game-header-profile-input game-header-profile-input--inline"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={32}
                autoFocus
                placeholder="表示名"
                aria-required={requireUsername}
              />
              <span className="game-header-profile-edit-actions game-header-profile-edit-actions--inline">
                <button
                  type="button"
                  className="game-header-profile-btn game-header-profile-btn--primary"
                  disabled={saving}
                  onClick={() => void saveUsername()}
                >
                  {saving ? '保存中…' : '保存'}
                </button>
                {!requireUsername && (
                  <button
                    type="button"
                    className="game-header-profile-btn"
                    disabled={saving}
                    onClick={() => {
                      setEditing(false);
                      syncDraft(session);
                      setMessage(null);
                    }}
                  >
                    キャンセル
                  </button>
                )}
              </span>
            </>
          ) : (
            <span className="game-header-profile-value game-header-profile-username-value">
              {username || '未設定'}
              <button
                type="button"
                className="game-header-profile-change"
                onClick={() => setEditing(true)}
              >
                変更
              </button>
            </span>
          )}
        </p>
      </div>

      {requireUsername && !editing && (
        <p className="game-header-profile-panel-hint">初回はユーザー名の設定が必要です。</p>
      )}

      {message && <p className="game-header-profile-panel-message">{message}</p>}

      <button
        type="button"
        className="game-header-profile-btn game-header-profile-btn--logout"
        onClick={() => void signOut()}
      >
        ログアウト
      </button>
    </div>
  );
}