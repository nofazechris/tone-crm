'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { SpalaHttpError } from '@/lib/spala';

export default function LoginPage() {
  const { user, loading, login, signup } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard');
  }, [loading, user, router]);

  // Show a notice when redirected here by an expired session. A transient
  // sessionStorage flag is the reliable signal (the ?expired=1 query can be
  // overwritten by the layout's auth-guard redirect); the query is a fallback.
  // Read the query directly — useSearchParams needs a Suspense boundary (Next 16).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const byQuery = new URLSearchParams(window.location.search).get('expired') === '1';
    let byFlag = false;
    try {
      byFlag = sessionStorage.getItem('tone_session_expired') === '1';
      if (byFlag) sessionStorage.removeItem('tone_session_expired');
    } catch {}
    if (byQuery || byFlag) setNotice('Your session expired. Please sign in again.');
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'signup') await signup(name, email, password, remember);
      else await login(email, password, remember);
      router.replace('/dashboard');
    } catch (err) {
      const msg = err instanceof SpalaHttpError ? err.message : 'Something went wrong. Please try again.';
      setError(mode === 'login' && (err as SpalaHttpError)?.status === 401 ? 'Invalid email or password.' : msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden lg:flex flex-col justify-between p-14 text-white"
        style={{ background: 'linear-gradient(150deg, #6366f1 0%, #8b5cf6 45%, #ec4899 100%)' }}>
        <div className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/20 backdrop-blur">◆</span>
          Tone CRM
        </div>
        <div className="max-w-md">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            The whole customer lifecycle, in one calm workspace.
          </h1>
          <p className="mt-5 text-base leading-7 text-white/80">
            Track leads, deals, projects, and follow-ups with the speed of Linear and
            the clarity of Notion — without the clutter.
          </p>
        </div>
        <div className="text-sm text-white/70">Leads → Deals → Projects → Revenue</div>
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm animate-in">
          <div className="mb-8 flex items-center gap-2 text-lg font-semibold tracking-tight lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-lg text-white" style={{ background: 'var(--primary)' }}>◆</span>
            Tone CRM
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">
            {mode === 'login' ? 'Welcome back' : 'Create your workspace'}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            {mode === 'login' ? 'Sign in to continue to your CRM.' : 'Start managing your pipeline in minutes.'}
          </p>

          {notice && (
            <div className="mt-6 rounded-[10px] border px-3 py-2.5 text-sm"
              style={{ background: 'var(--surface)', borderColor: 'var(--border-strong)', color: 'var(--foreground)' }}>
              {notice}
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="label" htmlFor="name">Full name</label>
                <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Cooper" required autoComplete="name" />
              </div>
            )}
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com" required autoComplete="email" />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={6} />
            </div>

            <label className="flex cursor-pointer select-none items-center gap-2 text-sm text-[var(--muted)]">
              <input type="checkbox" className="h-4 w-4 accent-[var(--primary)]"
                checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Keep me signed in on this device
            </label>

            {error && (
              <div className="rounded-[10px] border px-3 py-2.5 text-sm"
                style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full !h-11" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--muted)]">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              className="font-medium text-[var(--primary)] hover:underline"
              onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(null); }}
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
