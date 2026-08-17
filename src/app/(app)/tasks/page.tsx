'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, type Tasks, type Deals } from '@/lib/spala';
import { formatDate } from '@/lib/format';
import { Skeleton, EmptyState, PriorityBadge, Modal, Field } from '@/components/ui';
import { IconTasks, IconPlus, IconCheck } from '@/components/icons';

const COLUMNS: { key: 'todo' | 'in_progress' | 'done'; label: string; color: string }[] = [
  { key: 'todo', label: 'To do', color: '#6366f1' },
  { key: 'in_progress', label: 'In progress', color: '#f59e0b' },
  { key: 'done', label: 'Done', color: '#10b981' },
];

export default function TasksPage() {
  const [tasks, setTasks] = useState<Tasks[]>([]);
  const [deals, setDeals] = useState<Deals[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'board' | 'list'>('board');
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [t, d] = await Promise.all([api.listTasks(), api.listDeals()]);
      setTasks(t); setDeals(d);
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('new')) setCreating(true); }, []);

  async function complete(id: number) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: 'done', completed_at: new Date().toISOString() } : t)));
    try { await api.completeTask(id); } catch { await load(); }
  }

  const dealName = (id?: string | number) => deals.find((d) => String(d.id) === String(id))?.name;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{tasks.length} tasks · {tasks.filter((t) => t.status !== 'done').length} open</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-[var(--border)] bg-[var(--surface-2)] p-0.5 text-sm">
            {(['board', 'list'] as const).map((v) => (
              <button key={v} onClick={() => setView(v)}
                className={`rounded-full px-3.5 py-1.5 font-medium capitalize transition-colors ${view === v ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[var(--shadow-sm)]' : 'text-[var(--muted)]'}`}>{v}</button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={() => setCreating(true)}><IconPlus width={18} height={18} /> New task</button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} style={{ height: 320 }} />)}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState icon={<IconTasks width={26} height={26} />} title="No tasks yet"
          description="Create tasks and track them from to-do to done."
          action={<button className="btn btn-primary" onClick={() => setCreating(true)}>Add task</button>} />
      ) : view === 'board' ? (
        <div className="grid gap-4 md:grid-cols-3">
          {COLUMNS.map((col) => {
            const items = tasks.filter((t) => (t.status ?? 'todo') === col.key);
            return (
              <div key={col.key} className="rounded-[var(--radius)] bg-[var(--surface-2)] p-3">
                <div className="mb-3 flex items-center gap-2 px-1">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: col.color }} />
                  <span className="text-sm font-semibold">{col.label}</span>
                  <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--muted)]">{items.length}</span>
                </div>
                <div className="space-y-2.5">
                  {items.map((t) => (
                    <div key={t.id} className="card p-3.5 !shadow-[var(--shadow-sm)]">
                      <div className="flex items-start justify-between gap-2">
                        <span className={`text-sm font-medium leading-snug ${t.status === 'done' ? 'text-[var(--muted)] line-through' : ''}`}>{t.title}</span>
                        <PriorityBadge priority={t.priority} />
                      </div>
                      {dealName(t.deal_id) && <div className="mt-1 truncate text-xs text-[var(--muted)]">↳ {dealName(t.deal_id)}</div>}
                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="text-xs text-[var(--muted-2)]">{t.due_date ? `Due ${formatDate(t.due_date)}` : 'No due date'}</span>
                        {t.status !== 'done' && (
                          <button onClick={() => complete(t.id!)} className="btn btn-ghost !h-7 gap-1 !px-2 text-xs text-[var(--success)]"><IconCheck width={14} height={14} /> Done</button>
                        )}
                      </div>
                    </div>
                  ))}
                  {items.length === 0 && <div className="rounded-[12px] border border-dashed border-[var(--border-strong)] py-6 text-center text-xs text-[var(--muted-2)]">Nothing here</div>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-xs font-medium uppercase tracking-wide text-[var(--muted-2)]">
                <th className="px-5 py-3 font-medium">Task</th><th className="px-5 py-3 font-medium">Priority</th>
                <th className="px-5 py-3 font-medium">Related deal</th><th className="px-5 py-3 font-medium">Due</th>
                <th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)]">
                  <td className="px-5 py-3"><span className={t.status === 'done' ? 'text-[var(--muted)] line-through' : 'font-medium'}>{t.title}</span></td>
                  <td className="px-5 py-3"><PriorityBadge priority={t.priority} /></td>
                  <td className="px-5 py-3 text-[var(--muted)]">{dealName(t.deal_id) ?? '—'}</td>
                  <td className="px-5 py-3 text-[var(--muted)]">{t.due_date ? formatDate(t.due_date) : '—'}</td>
                  <td className="px-5 py-3 text-[var(--muted)] capitalize">{(t.status ?? 'todo').replace('_', ' ')}</td>
                  <td className="px-5 py-3 text-right">{t.status !== 'done' && <button onClick={() => complete(t.id!)} className="btn btn-ghost !h-7 gap-1 !px-2 text-xs text-[var(--success)]"><IconCheck width={14} height={14} /> Done</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {creating && <NewTaskModal deals={deals} onClose={() => setCreating(false)} onCreated={(t) => { setTasks((prev) => [t, ...prev]); setCreating(false); }} />}
    </div>
  );
}

function NewTaskModal({ deals, onClose, onCreated }: { deals: Deals[]; onClose: () => void; onCreated: (t: Tasks) => void }) {
  const [f, setF] = useState({ title: '', description: '', priority: 'medium', status: 'todo', due_date: '', deal_id: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit() {
    if (!f.title.trim()) { setError('Title is required.'); return; }
    setBusy(true); setError(null);
    try {
      const t = await api.createTask({
        title: f.title.trim(), description: f.description || undefined, priority: f.priority,
        status: f.status, due_date: f.due_date || undefined, deal_id: f.deal_id ? Number(f.deal_id) : undefined,
      });
      onCreated(t);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to create task.'); } finally { setBusy(false); }
  }

  return (
    <Modal open onClose={onClose} title="New task"
      footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={submit} disabled={busy}>{busy ? 'Creating…' : 'Create task'}</button></>}>
      <div className="space-y-4">
        <Field label="Title"><input className="input" value={f.title} onChange={set('title')} placeholder="Follow up with Acme" autoFocus /></Field>
        <Field label="Description"><textarea className="input !h-20 py-2" value={f.description} onChange={set('description')} placeholder="Optional details…" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Priority">
            <select className="input" value={f.priority} onChange={set('priority')}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
            </select>
          </Field>
          <Field label="Status">
            <select className="input" value={f.status} onChange={set('status')}>
              <option value="todo">To do</option><option value="in_progress">In progress</option><option value="done">Done</option>
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Due date"><input className="input" type="date" value={f.due_date} onChange={set('due_date')} /></Field>
          <Field label="Related deal">
            <select className="input" value={f.deal_id} onChange={set('deal_id')}>
              <option value="">— None —</option>
              {deals.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>
        </div>
        {error && <div className="rounded-[10px] px-3 py-2 text-sm" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>{error}</div>}
      </div>
    </Modal>
  );
}
