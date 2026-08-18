'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { api, type SearchResults } from '@/lib/spala';
import { Avatar } from './ui';
import {
  IconDashboard, IconPipeline, IconContacts, IconCompanies, IconProjects, IconTasks,
  IconCalendar, IconReports, IconBell, IconSettings, IconSearch, IconPlus, IconLogout,
  IconChevronLeft, IconX, IconMenu,
} from './icons';

type NavItem = { href: string; label: string; icon: (p: { width?: number; height?: number }) => React.ReactElement; ready: boolean };

const NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: IconDashboard, ready: true },
  { href: '/pipeline', label: 'Pipeline', icon: IconPipeline, ready: true },
  { href: '/contacts', label: 'Contacts', icon: IconContacts, ready: true },
  { href: '/companies', label: 'Companies', icon: IconCompanies, ready: true },
  { href: '/projects', label: 'Projects', icon: IconProjects, ready: true },
  { href: '/tasks', label: 'Tasks', icon: IconTasks, ready: true },
  { href: '/calendar', label: 'Calendar', icon: IconCalendar, ready: true },
  { href: '/reports', label: 'Reports', icon: IconReports, ready: true },
  { href: '/notifications', label: 'Notifications', icon: IconBell, ready: true },
  { href: '/settings', label: 'Settings', icon: IconSettings, ready: true },
];

function NavLinks({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
      {NAV.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + '/');
        const Icon = item.icon;
        const cls = `group flex items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium transition-colors ${
          active ? 'bg-[var(--primary-soft)] text-[var(--primary)]' : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]'
        } ${!item.ready ? 'cursor-not-allowed opacity-50' : ''}`;
        const inner = (
          <>
            <Icon width={20} height={20} />
            {!collapsed && <span className="truncate">{item.label}</span>}
            {!collapsed && !item.ready && <span className="ml-auto text-[10px] uppercase tracking-wide text-[var(--muted-2)]">soon</span>}
          </>
        );
        return item.ready ? (
          <Link key={item.href} href={item.href} className={cls} title={item.label} onClick={onNavigate}>{inner}</Link>
        ) : (
          <button key={item.href} className={cls} title={`${item.label} — coming soon`} disabled>{inner}</button>
        );
      })}
    </nav>
  );
}

function Brand({ collapsed }: { collapsed?: boolean }) {
  return (
    <div className="flex h-16 items-center gap-2.5 px-5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white" style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>◆</span>
      {!collapsed && <span className="text-[15px] font-semibold tracking-tight">Tone CRM</span>}
    </div>
  );
}

function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside
      className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] md:flex transition-[width] duration-200"
      style={{ width: collapsed ? 76 : 248 }}
    >
      <Brand collapsed={collapsed} />
      <NavLinks collapsed={collapsed} />
      <button onClick={onToggle} className="m-3 flex h-9 items-center justify-center gap-2 rounded-[12px] text-[var(--muted)] hover:bg-[var(--surface-2)]" title="Toggle sidebar">
        <IconChevronLeft width={18} height={18} style={{ transform: collapsed ? 'rotate(180deg)' : undefined }} />
        {!collapsed && <span className="text-xs font-medium">Collapse</span>}
      </button>
    </aside>
  );
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  // Close the drawer whenever the route changes.
  useEffect(() => { onClose(); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Prevent the page behind the drawer from scrolling while it's open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey); };
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-50 md:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <aside
        className={`absolute left-0 top-0 flex h-full w-[264px] max-w-[82%] flex-col border-r border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)] transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
      >
        <div className="flex items-center justify-between pr-3">
          <Brand />
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--surface-2)]" title="Close menu">
            <IconX width={18} height={18} />
          </button>
        </div>
        <NavLinks collapsed={false} onNavigate={onClose} />
      </aside>
    </div>
  );
}

function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState<SearchResults | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 30); }, [open]);
  useEffect(() => {
    if (!q.trim()) { setRes(null); return; }
    const t = setTimeout(async () => {
      setBusy(true);
      try { setRes(await api.search(q.trim())); } catch { /* ignore */ } finally { setBusy(false); }
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  if (!open) return null;
  const groups: { label: string; items: { id?: number; label: string; href: string }[] }[] = res ? [
    { label: 'Deals', items: res.deals.map((d) => ({ id: d.id, label: d.name, href: `/pipeline` })) },
    { label: 'Contacts', items: res.contacts.map((c) => ({ id: c.id, label: c.name, href: `/contacts` })) },
    { label: 'Companies', items: res.companies.map((c) => ({ id: c.id, label: c.name, href: `/companies` })) },
    { label: 'Projects', items: res.projects.map((p) => ({ id: p.id, label: p.name, href: `/projects` })) },
    { label: 'Tasks', items: res.tasks.map((t) => ({ id: t.id, label: t.title, href: `/tasks` })) },
  ].filter((g) => g.items.length) : [];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 backdrop-blur-sm sm:pt-24" onClick={onClose}>
      <div className="card animate-in w-full max-w-xl overflow-hidden !rounded-[var(--radius-lg)] !shadow-[var(--shadow-lg)]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4">
          <IconSearch width={18} height={18} className="text-[var(--muted)]" />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search deals, contacts, companies…"
            className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[var(--muted-2)]" />
          <kbd className="rounded-md border border-[var(--border)] px-1.5 py-0.5 text-[11px] text-[var(--muted)]">Esc</kbd>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {busy && <div className="px-3 py-6 text-center text-sm text-[var(--muted)]">Searching…</div>}
          {!busy && q && groups.length === 0 && <div className="px-3 py-6 text-center text-sm text-[var(--muted)]">No results for “{q}”.</div>}
          {!q && <div className="px-3 py-6 text-center text-sm text-[var(--muted-2)]">Type to search across your workspace.</div>}
          {groups.map((g) => (
            <div key={g.label} className="mb-2">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-2)]">{g.label}</div>
              {g.items.map((it) => (
                <button key={`${g.label}-${it.id}`} onClick={() => { router.push(it.href); onClose(); }}
                  className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-sm hover:bg-[var(--surface-2)]">
                  {it.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Topbar({ onOpenSearch, onQuickCreate, onOpenMenu }: { onOpenSearch: () => void; onQuickCreate: () => void; onOpenMenu: () => void }) {
  const { user, logout } = useAuth();
  const [menu, setMenu] = useState(false);
  const [unread, setUnread] = useState(0);
  const pathname = usePathname();
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  // Refresh the unread badge on mount and whenever the route changes
  // (so it clears after visiting the Notifications page).
  useEffect(() => {
    let active = true;
    api.listNotifications()
      .then((n) => { if (active) setUnread(n.filter((x) => !x.read).length); })
      .catch(() => { /* ignore */ });
    return () => { active = false; };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-[var(--border)] bg-[var(--surface)]/80 px-4 backdrop-blur sm:gap-4 sm:px-5">
      <button onClick={onOpenMenu} title="Open menu"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)] md:hidden">
        <IconMenu width={20} height={20} />
      </button>
      <div className="hidden text-sm text-[var(--muted)] lg:block">{today}</div>
      <button onClick={onOpenSearch}
        className="flex h-10 max-w-md flex-1 items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-4 text-sm text-[var(--muted)] transition-colors hover:border-[var(--border-strong)]">
        <IconSearch width={16} height={16} />
        <span>Search…</span>
        <kbd className="ml-auto rounded-md border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[11px]">⌘K</kbd>
      </button>
      <div className="ml-auto flex items-center gap-2">
        <button onClick={onQuickCreate} className="btn btn-primary !h-10"><IconPlus width={18} height={18} /><span className="hidden sm:inline">Create</span></button>
        <Link href="/notifications" title="Notifications"
          className="relative grid h-10 w-10 place-items-center rounded-full text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]">
          <IconBell width={20} height={20} />
          {unread > 0 && (
            <span className="absolute right-1.5 top-1.5 grid min-w-[16px] place-items-center rounded-full bg-[var(--danger)] px-1 text-[10px] font-semibold leading-4 text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Link>
        <div className="relative">
          <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-full p-0.5 hover:bg-[var(--surface-2)]">
            <Avatar name={user?.name} url={user?.avatar_url} size={34} />
          </button>
          {menu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
              <div className="card animate-in absolute right-0 z-20 mt-2 w-56 overflow-hidden !rounded-[14px] !shadow-[var(--shadow-lg)] p-1.5">
                <div className="px-3 py-2">
                  <div className="truncate text-sm font-medium">{user?.name}</div>
                  <div className="truncate text-xs text-[var(--muted)]">{user?.email}</div>
                </div>
                <div className="my-1 h-px bg-[var(--border)]" />
                <button onClick={logout} className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm text-[var(--danger)] hover:bg-[var(--danger-soft)]">
                  <IconLogout width={18} height={18} /> Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState(false);
  const [quick, setQuick] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <MobileDrawer open={mobileNav} onClose={() => setMobileNav(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenSearch={() => setSearch(true)} onQuickCreate={() => setQuick(true)} onOpenMenu={() => setMobileNav(true)} />
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-5 py-7 sm:px-8">{children}</main>
      </div>
      <GlobalSearch open={search} onClose={() => setSearch(false)} />
      {quick && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 backdrop-blur-sm sm:pt-28" onClick={() => setQuick(false)}>
          <div className="card animate-in w-full max-w-sm overflow-hidden !rounded-[var(--radius-lg)] p-2 !shadow-[var(--shadow-lg)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-sm font-semibold">Quick create</span>
              <button className="btn btn-ghost !h-7 !w-7 !p-0" onClick={() => setQuick(false)}><IconX width={16} height={16} /></button>
            </div>
            {[
              { label: 'New deal', href: '/pipeline?new=1' },
              { label: 'New contact', href: '/contacts?new=1' },
              { label: 'New company', href: '/companies?new=1' },
            ].map((a) => (
              <button key={a.href} onClick={() => { setQuick(false); router.push(a.href); }}
                className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2.5 text-left text-sm hover:bg-[var(--surface-2)]">
                <IconPlus width={16} height={16} className="text-[var(--muted)]" /> {a.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
