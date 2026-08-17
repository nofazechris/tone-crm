'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, type Meetings, type Tasks, type Deals, type Contacts } from '@/lib/spala';
import { Skeleton, Modal, Field } from '@/components/ui';
import { IconPlus, IconChevronLeft } from '@/components/icons';

type Ev = { id: string; date: Date; label: string; kind: 'meeting' | 'task'; color: string };

function ymd(d: Date) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
const TYPE_COLOR: Record<string, string> = { meeting: '#6366f1', call: '#8b5cf6', deadline: '#ef4444', task: '#f59e0b' };

export default function CalendarPage() {
  const [cursor, setCursor] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [meetings, setMeetings] = useState<Meetings[]>([]);
  const [tasks, setTasks] = useState<Tasks[]>([]);
  const [deals, setDeals] = useState<Deals[]>([]);
  const [contacts, setContacts] = useState<Contacts[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [m, t, d, c] = await Promise.all([api.listMeetings(), api.listTasks(), api.listDeals(), api.listContacts()]);
      setMeetings(m); setTasks(t); setDeals(d); setContacts(c);
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const events: Ev[] = useMemo(() => {
    const evs: Ev[] = [];
    for (const m of meetings) {
      if (!m.start_time) continue;
      const d = new Date(m.start_time);
      if (!Number.isNaN(d.getTime())) evs.push({ id: `m${m.id}`, date: d, label: m.title, kind: 'meeting', color: TYPE_COLOR[m.type ?? 'meeting'] ?? '#6366f1' });
    }
    for (const t of tasks) {
      if (!t.due_date || t.status === 'done') continue;
      const d = new Date(t.due_date);
      if (!Number.isNaN(d.getTime())) evs.push({ id: `t${t.id}`, date: d, label: t.title, kind: 'task', color: TYPE_COLOR.task });
    }
    return evs;
  }, [meetings, tasks]);

  const byDay = useMemo(() => {
    const map = new Map<string, Ev[]>();
    for (const e of events) { const k = ymd(e.date); (map.get(k) ?? map.set(k, []).get(k)!).push(e); }
    return map;
  }, [events]);

  // Build 6-week grid starting on Sunday
  const gridStart = new Date(cursor);
  gridStart.setDate(1 - cursor.getDay());
  const days = Array.from({ length: 42 }, (_, i) => { const d = new Date(gridStart); d.setDate(gridStart.getDate() + i); return d; });
  const todayKey = ymd(new Date());
  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const upcoming = [...events].filter((e) => e.date >= new Date(Date.now() - 86400000)).sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Meetings and task deadlines</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <button className="btn btn-ghost !h-9 !w-9 !p-0" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}><IconChevronLeft width={18} height={18} /></button>
            <span className="min-w-[140px] text-center text-sm font-semibold">{monthLabel}</span>
            <button className="btn btn-ghost !h-9 !w-9 !p-0" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}><IconChevronLeft width={18} height={18} style={{ transform: 'rotate(180deg)' }} /></button>
          </div>
          <button className="btn btn-outline !h-9" onClick={() => { const d = new Date(); setCursor(new Date(d.getFullYear(), d.getMonth(), 1)); }}>Today</button>
          <button className="btn btn-primary" onClick={() => setCreating(true)}><IconPlus width={18} height={18} /> New meeting</button>
        </div>
      </div>

      {loading ? <Skeleton style={{ height: 520 }} /> : (
        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <div className="card overflow-hidden">
            <div className="grid grid-cols-7 border-b border-[var(--border)] text-center text-xs font-medium uppercase tracking-wide text-[var(--muted-2)]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-2.5">{d}</div>)}
            </div>
            <div className="grid grid-cols-7">
              {days.map((d, i) => {
                const key = ymd(d);
                const inMonth = d.getMonth() === cursor.getMonth();
                const dayEvents = byDay.get(key) ?? [];
                const isToday = key === todayKey;
                return (
                  <div key={i} className={`min-h-[92px] border-b border-r border-[var(--border)] p-1.5 ${!inMonth ? 'bg-[var(--surface-2)]/50' : ''} ${i % 7 === 6 ? 'border-r-0' : ''}`}>
                    <div className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${isToday ? 'bg-[var(--primary)] text-white' : inMonth ? 'text-[var(--foreground)]' : 'text-[var(--muted-2)]'}`}>{d.getDate()}</div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 3).map((e) => (
                        <div key={e.id} className="flex items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium" style={{ background: `${e.color}1a`, color: e.color }} title={e.label}>
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: e.color }} />
                          <span className="truncate">{e.label}</span>
                        </div>
                      ))}
                      {dayEvents.length > 3 && <div className="px-1.5 text-[11px] text-[var(--muted-2)]">+{dayEvents.length - 3} more</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card h-fit p-5">
            <h2 className="text-base font-semibold">Upcoming</h2>
            <p className="mb-4 mt-0.5 text-sm text-[var(--muted)]">Next events</p>
            {upcoming.length === 0 ? <p className="py-6 text-center text-sm text-[var(--muted)]">Nothing scheduled.</p> : (
              <ul className="space-y-3">
                {upcoming.map((e) => (
                  <li key={e.id} className="flex gap-3">
                    <div className="flex w-10 shrink-0 flex-col items-center">
                      <span className="text-[11px] font-medium uppercase text-[var(--muted-2)]">{e.date.toLocaleDateString('en-US', { month: 'short' })}</span>
                      <span className="text-lg font-semibold leading-none">{e.date.getDate()}</span>
                    </div>
                    <div className="min-w-0 border-l-2 pl-3" style={{ borderColor: e.color }}>
                      <div className="truncate text-sm font-medium">{e.label}</div>
                      <div className="text-xs capitalize text-[var(--muted)]">{e.kind === 'task' ? 'Task due' : e.date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {creating && <NewMeetingModal deals={deals} contacts={contacts} onClose={() => setCreating(false)} onCreated={(m) => { setMeetings((prev) => [...prev, m]); setCreating(false); }} />}
    </div>
  );
}

function NewMeetingModal({ deals, contacts, onClose, onCreated }: { deals: Deals[]; contacts: Contacts[]; onClose: () => void; onCreated: (m: Meetings) => void }) {
  const [f, setF] = useState({ title: '', type: 'meeting', start_time: '', end_time: '', location: '', meeting_link: '', deal_id: '', contact_id: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit() {
    if (!f.title.trim()) { setError('Title is required.'); return; }
    if (!f.start_time) { setError('Start time is required.'); return; }
    setBusy(true); setError(null);
    try {
      const m = await api.createMeeting({
        title: f.title.trim(), type: f.type, start_time: new Date(f.start_time).toISOString(),
        end_time: f.end_time ? new Date(f.end_time).toISOString() : undefined,
        location: f.location || undefined, meeting_link: f.meeting_link || undefined,
        deal_id: f.deal_id ? Number(f.deal_id) : undefined, contact_id: f.contact_id ? Number(f.contact_id) : undefined,
      });
      onCreated(m);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to create meeting.'); } finally { setBusy(false); }
  }

  return (
    <Modal open onClose={onClose} title="New meeting"
      footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={submit} disabled={busy}>{busy ? 'Creating…' : 'Create meeting'}</button></>}>
      <div className="space-y-4">
        <Field label="Title"><input className="input" value={f.title} onChange={set('title')} placeholder="Discovery call with Acme" autoFocus /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Type">
            <select className="input" value={f.type} onChange={set('type')}>
              <option value="meeting">Meeting</option><option value="call">Call</option><option value="deadline">Deadline</option><option value="task">Task</option>
            </select>
          </Field>
          <Field label="Location"><input className="input" value={f.location} onChange={set('location')} placeholder="Zoom / Office" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Start"><input className="input" type="datetime-local" value={f.start_time} onChange={set('start_time')} /></Field>
          <Field label="End"><input className="input" type="datetime-local" value={f.end_time} onChange={set('end_time')} /></Field>
        </div>
        <Field label="Meeting link"><input className="input" value={f.meeting_link} onChange={set('meeting_link')} placeholder="https://…" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Related deal">
            <select className="input" value={f.deal_id} onChange={set('deal_id')}>
              <option value="">— None —</option>{deals.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>
          <Field label="Contact">
            <select className="input" value={f.contact_id} onChange={set('contact_id')}>
              <option value="">— None —</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </div>
        {error && <div className="rounded-[10px] px-3 py-2 text-sm" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>{error}</div>}
      </div>
    </Modal>
  );
}
