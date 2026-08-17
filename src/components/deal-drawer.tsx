'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, type Deals, type PipelineStages, type Companies, type Contacts, type Notes, type Comments } from '@/lib/spala';
import { formatCurrency, formatDate, formatRelative } from '@/lib/format';
import { PriorityBadge, ConfirmDialog } from './ui';
import { IconX, IconTrophy, IconTrend, IconPlus } from './icons';

type Tab = 'overview' | 'notes' | 'comments';

export function DealDrawer({ deal, stages, companies, contacts, onClose, onChanged, onDeleted }: {
  deal: Deals;
  stages: PipelineStages[];
  companies: Companies[];
  contacts: Contacts[];
  onClose: () => void;
  onChanged: (d: Deals) => void;
  onDeleted: (id: number) => void;
}) {
  const [tab, setTab] = useState<Tab>('overview');
  const [notes, setNotes] = useState<Notes[]>([]);
  const [comments, setComments] = useState<Comments[]>([]);
  const [noteText, setNoteText] = useState('');
  const [commentText, setCommentText] = useState('');
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState<null | 'lose' | 'delete'>(null);
  const pid = String(deal.id);

  const loadThreads = useCallback(async () => {
    try {
      const [n, c] = await Promise.all([api.listNotes('deal', pid), api.listComments('deal', pid)]);
      setNotes(n); setComments(c);
    } catch { /* ignore */ }
  }, [pid]);
  useEffect(() => { void loadThreads(); }, [loadThreads]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const stage = stages.find((s) => String(s.id) === String(deal.stage_id));
  const wonStage = stages.find((s) => s.type === 'won');
  const lostStage = stages.find((s) => s.type === 'lost');
  const companyName = companies.find((c) => String(c.id) === String(deal.company_id))?.name;
  const contactName = contacts.find((c) => String(c.id) === String(deal.contact_id))?.name;

  async function win() {
    if (!wonStage) return;
    setBusy(true);
    try { onChanged(await api.winDeal(deal.id!, { stage_id: wonStage.id! })); } finally { setBusy(false); }
  }
  async function confirmLose(reason?: string) {
    if (!lostStage) return;
    setBusy(true);
    try {
      onChanged(await api.loseDeal(deal.id!, { stage_id: lostStage.id!, lost_reason: reason?.trim() || undefined }));
      setDialog(null);
    } finally { setBusy(false); }
  }
  async function confirmDelete() {
    setBusy(true);
    try { await api.deleteDeal(deal.id!); onDeleted(deal.id!); } finally { setBusy(false); }
  }

  async function addNote() {
    if (!noteText.trim()) return;
    const n = await api.createNote({ content: noteText.trim(), parent_type: 'deal', parent_id: pid });
    setNotes((prev) => [n, ...prev]); setNoteText('');
  }
  async function addComment() {
    if (!commentText.trim()) return;
    const c = await api.createComment({ content: commentText.trim(), parent_type: 'deal', parent_id: pid });
    setComments((prev) => [...prev, c]); setCommentText('');
  }

  const overviewRows: [string, React.ReactNode][] = [
    ['Value', <span key="v" className="font-semibold">{formatCurrency(deal.value, deal.currency ?? 'USD')}</span>],
    ['Stage', stage?.name ?? '—'],
    ['Status', <span key="s" className="capitalize">{deal.status ?? 'open'}</span>],
    ['Priority', <PriorityBadge key="p" priority={deal.priority} />],
    ['Company', companyName ?? '—'],
    ['Contact', contactName ?? '—'],
    ['Source', deal.source ?? '—'],
    ['Expected close', formatDate(deal.expected_close_date)],
    ['Closed', formatDate(deal.closed_at)],
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="flex h-full w-full max-w-md flex-col bg-[var(--surface)] shadow-[var(--shadow-lg)] animate-in" style={{ animationName: 'slideIn' }} onClick={(e) => e.stopPropagation()}>
        <style>{`@keyframes slideIn{from{transform:translateX(20px);opacity:.6}to{transform:none;opacity:1}}`}</style>
        {/* Header */}
        <div className="border-b border-[var(--border)] px-6 py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold leading-snug">{deal.name}</h2>
              <div className="mt-1 flex items-center gap-2 text-sm text-[var(--muted)]">
                <span className="h-2 w-2 rounded-full" style={{ background: stage?.color ?? 'var(--primary)' }} />
                {stage?.name}{companyName && ` · ${companyName}`}
              </div>
            </div>
            <button className="btn btn-ghost !h-8 !w-8 !p-0" onClick={onClose}><IconX width={18} height={18} /></button>
          </div>
          {deal.status === 'open' && (
            <div className="mt-4 flex gap-2">
              <button className="btn btn-outline !h-9 flex-1 gap-1.5 text-[var(--success)]" onClick={win} disabled={busy}><IconTrophy width={16} height={16} /> Mark won</button>
              <button className="btn btn-outline !h-9 flex-1 gap-1.5 text-[var(--danger)]" onClick={() => setDialog('lose')} disabled={busy}><IconTrend width={16} height={16} style={{ transform: 'scaleY(-1)' }} /> Mark lost</button>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-[var(--border)] px-4">
          {(['overview', 'notes', 'comments'] as Tab[]).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`relative px-3 py-3 text-sm font-medium capitalize transition-colors ${tab === t ? 'text-[var(--primary)]' : 'text-[var(--muted)] hover:text-[var(--foreground)]'}`}>
              {t}{t === 'notes' && notes.length ? ` (${notes.length})` : ''}{t === 'comments' && comments.length ? ` (${comments.length})` : ''}
              {tab === t && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-[var(--primary)]" />}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'overview' && (
            <dl className="space-y-3">
              {overviewRows.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 text-sm">
                  <dt className="text-[var(--muted)]">{k}</dt>
                  <dd className="text-right">{v}</dd>
                </div>
              ))}
            </dl>
          )}

          {tab === 'notes' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input className="input" value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Add a note…" onKeyDown={(e) => e.key === 'Enter' && addNote()} />
                <button className="btn btn-primary !px-3" onClick={addNote}><IconPlus width={18} height={18} /></button>
              </div>
              {notes.length === 0 ? <p className="py-8 text-center text-sm text-[var(--muted)]">No notes yet.</p> : (
                <ul className="space-y-3">
                  {notes.map((n) => (
                    <li key={n.id} className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                      {n.title && <div className="text-sm font-medium">{n.title}</div>}
                      <div className="text-sm">{n.content}</div>
                      <div className="mt-1 text-xs text-[var(--muted-2)]">{formatRelative(n.created_at)}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'comments' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input className="input" value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Write a comment…" onKeyDown={(e) => e.key === 'Enter' && addComment()} />
                <button className="btn btn-primary !px-3" onClick={addComment}><IconPlus width={18} height={18} /></button>
              </div>
              {comments.length === 0 ? <p className="py-8 text-center text-sm text-[var(--muted)]">No comments yet.</p> : (
                <ul className="space-y-3">
                  {comments.map((c) => (
                    <li key={c.id} className="flex gap-3">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />
                      <div>
                        <div className="text-sm">{c.content}</div>
                        <div className="mt-0.5 text-xs text-[var(--muted-2)]">{formatRelative(c.created_at)}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--border)] px-6 py-3">
          <button className="text-sm font-medium text-[var(--danger)] hover:underline" onClick={() => setDialog('delete')} disabled={busy}>Delete deal</button>
        </div>
      </div>

      <div onClick={(e) => e.stopPropagation()}>
        <ConfirmDialog
          open={dialog === 'lose'}
          title="Mark deal as lost"
          message="Move this deal to the lost stage. Add a reason to help with reporting."
          prompt
          placeholder="Reason for losing (optional)"
          confirmLabel="Mark lost"
          busy={busy}
          onConfirm={confirmLose}
          onCancel={() => setDialog(null)}
        />
        <ConfirmDialog
          open={dialog === 'delete'}
          title="Delete deal"
          message="This permanently deletes the deal and cannot be undone."
          confirmLabel="Delete deal"
          busy={busy}
          onConfirm={confirmDelete}
          onCancel={() => setDialog(null)}
        />
      </div>
    </div>
  );
}
