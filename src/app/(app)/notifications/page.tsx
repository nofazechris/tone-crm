'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, type Notifications } from '@/lib/spala';
import { formatRelative } from '@/lib/format';
import { Skeleton, EmptyState, ConfirmDialog } from '@/components/ui';
import {
  IconBell, IconCheck, IconX, IconTrophy, IconTrend, IconTasks,
  IconCalendar, IconContacts, IconMoney, IconProjects,
} from '@/components/icons';

type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

const TYPE_META: Record<string, { label: string; tone: Tone; icon: (p: { width?: number; height?: number; style?: React.CSSProperties }) => React.ReactElement }> = {
  deal_won: { label: 'Deal won', tone: 'success', icon: IconTrophy },
  deal_lost: { label: 'Deal lost', tone: 'danger', icon: IconTrend },
  deal_updated: { label: 'Deal updated', tone: 'primary', icon: IconMoney },
  task_assigned: { label: 'Task assigned', tone: 'primary', icon: IconTasks },
  meeting_reminder: { label: 'Meeting reminder', tone: 'warning', icon: IconCalendar },
  comment_mention: { label: 'Mention', tone: 'primary', icon: IconContacts },
  project_updated: { label: 'Project updated', tone: 'primary', icon: IconProjects },
};
const FALLBACK_META = { label: 'Notification', tone: 'neutral' as Tone, icon: IconBell };

const TONE_VARS: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: 'var(--surface-2)', fg: 'var(--muted)' },
  primary: { bg: 'var(--primary-soft)', fg: 'var(--primary)' },
  success: { bg: 'var(--success-soft)', fg: 'var(--success)' },
  warning: { bg: 'var(--warning-soft)', fg: 'var(--warning)' },
  danger: { bg: 'var(--danger-soft)', fg: 'var(--danger)' },
};

export default function NotificationsPage() {
  const [items, setItems] = useState<Notifications[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [busy, setBusy] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems(await api.listNotifications()); } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const unread = items.filter((n) => !n.read);
  const shown = filter === 'unread' ? unread : items;

  async function markRead(n: Notifications) {
    if (n.read || n.id == null) return;
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    try { await api.readNotification(n.id); } catch { await load(); }
  }
  async function markAll() {
    if (!unread.length) return;
    setBusy(true);
    setItems((prev) => prev.map((x) => ({ ...x, read: true })));
    try { await api.readAllNotifications(); } catch { await load(); } finally { setBusy(false); }
  }
  async function remove(n: Notifications) {
    if (n.id == null) return;
    setItems((prev) => prev.filter((x) => x.id !== n.id));
    try { await api.deleteNotification(n.id); } catch { await load(); }
  }
  async function clearAll() {
    setBusy(true);
    const snapshot = items;
    setItems([]);
    try {
      await Promise.all(snapshot.filter((n) => n.id != null).map((n) => api.deleteNotification(n.id!)));
      setConfirmClear(false);
    } catch { await load(); } finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {items.length} total{unread.length ? ` · ${unread.length} unread` : ' · all caught up'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-sm">
            {(['all', 'unread'] as const).map((v) => (
              <button key={v} onClick={() => setFilter(v)}
                className={`rounded-full px-3.5 py-1.5 font-medium capitalize transition-colors ${filter === v ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--shadow-sm)]' : 'text-[var(--muted)]'}`}>
                {v}{v === 'unread' && unread.length ? ` (${unread.length})` : ''}
              </button>
            ))}
          </div>
          <button className="btn btn-outline !h-9 gap-1.5" onClick={markAll} disabled={busy || !unread.length}>
            <IconCheck width={16} height={16} /> Mark all read
          </button>
          {items.length > 0 && (
            <button className="btn btn-ghost !h-9 text-[var(--muted)]" onClick={() => setConfirmClear(true)} disabled={busy}>
              Clear all
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} style={{ height: 76 }} />)}
        </div>
      ) : shown.length === 0 ? (
        <EmptyState
          icon={<IconBell width={26} height={26} />}
          title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
          description={filter === 'unread'
            ? 'You’re all caught up. New activity will show up here.'
            : 'When you win or lose a deal, get assigned a task, or are mentioned, it’ll appear here.'}
        />
      ) : (
        <ul className="space-y-2.5">
          {shown.map((n) => {
            const meta = TYPE_META[n.type] ?? FALLBACK_META;
            const t = TONE_VARS[meta.tone];
            const Icon = meta.icon;
            return (
              <li key={n.id}
                className={`group flex items-start gap-4 rounded-[var(--radius)] border px-4 py-3.5 transition-colors ${
                  n.read ? 'border-[var(--border)] bg-[var(--surface)]' : 'border-[var(--primary-soft)] bg-[var(--primary-soft)]/30'
                }`}>
                <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                  style={{ background: t.bg, color: t.fg }}>
                  <Icon width={20} height={20} style={n.type === 'deal_lost' ? { transform: 'scaleY(-1)' } : undefined} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold">{n.title}</span>
                    {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" title="Unread" />}
                  </div>
                  {n.message && <p className="mt-0.5 truncate text-sm text-[var(--muted)]">{n.message}</p>}
                  <div className="mt-1 flex items-center gap-2 text-xs text-[var(--muted-2)]">
                    <span>{meta.label}</span>
                    {n.created_at && <><span>·</span><span>{formatRelative(n.created_at)}</span></>}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                  {!n.read && (
                    <button className="btn btn-ghost !h-8 !w-8 !p-0" title="Mark as read" onClick={() => markRead(n)}>
                      <IconCheck width={16} height={16} />
                    </button>
                  )}
                  <button className="btn btn-ghost !h-8 !w-8 !p-0 text-[var(--muted)] hover:text-[var(--danger)]" title="Delete" onClick={() => remove(n)}>
                    <IconX width={16} height={16} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={confirmClear}
        title="Clear all notifications"
        message="This deletes every notification in your inbox. This cannot be undone."
        confirmLabel="Clear all"
        busy={busy}
        onConfirm={clearAll}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
