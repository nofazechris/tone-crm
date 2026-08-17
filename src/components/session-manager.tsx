'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Modal } from './ui';

/** Show the warning modal this many ms before the absolute session expiry. */
const WARN_BEFORE_MS = 60_000;

/**
 * Enforces the absolute 8h session lifetime on the client. Rendered only inside
 * the authenticated app shell. Within the last 60s it shows a countdown modal
 * with "Stay signed in"; at expiry it clears the session and redirects to the
 * login page with an "expired" notice.
 */
export function SessionManager() {
  const { expiresAt, staySignedIn, logout } = useAuth();
  const router = useRouter();
  const [warnSeconds, setWarnSeconds] = useState<number | null>(null);
  const expiredRef = useRef(false);

  useEffect(() => {
    if (expiresAt == null) return;
    expiredRef.current = false;

    const tick = () => {
      const msLeft = expiresAt - Date.now();
      if (msLeft <= 0) {
        if (expiredRef.current) return;
        expiredRef.current = true;
        setWarnSeconds(null);
        // Flag the reason so the login page can show the notice regardless of
        // which redirect (this one or the layout's auth guard) lands last.
        try { sessionStorage.setItem('tone_session_expired', '1'); } catch {}
        logout();
        router.replace('/login?expired=1');
        return;
      }
      setWarnSeconds(msLeft <= WARN_BEFORE_MS ? Math.ceil(msLeft / 1000) : null);
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt, logout, router]);

  if (warnSeconds == null) return null;

  return (
    <Modal
      open
      onClose={staySignedIn}
      title="Your session is about to expire"
      footer={
        <>
          <button
            className="btn btn-ghost"
            onClick={() => {
              logout();
              router.replace('/login');
            }}
          >
            Log out now
          </button>
          <button className="btn btn-primary" onClick={staySignedIn}>Stay signed in</button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-[var(--muted)]">
        For your security you&apos;ll be signed out in{' '}
        <span className="font-semibold text-[var(--foreground)]">{warnSeconds}s</span>. Choose
        &ldquo;Stay signed in&rdquo; to keep working.
      </p>
    </Modal>
  );
}
