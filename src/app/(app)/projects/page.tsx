'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, type Projects, type Companies } from '@/lib/spala';
import { formatCurrency, formatDate } from '@/lib/format';
import { Skeleton, EmptyState, Badge, Modal, Field } from '@/components/ui';
import { IconProjects, IconPlus } from '@/components/icons';

const STATUS_TONE: Record<string, 'neutral' | 'primary' | 'success' | 'warning' | 'danger'> = {
  planning: 'neutral', active: 'primary', on_hold: 'warning', completed: 'success', cancelled: 'danger',
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Projects[]>([]);
  const [companies, setCompanies] = useState<Companies[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([api.listProjects(), api.listCompanies()]);
      setProjects(p); setCompanies(c);
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('new')) setCreating(true); }, []);

  const companyName = (id?: string | number) => companies.find((c) => String(c.id) === String(id))?.name;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{projects.length} projects · {projects.filter((p) => p.status === 'active').length} active</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreating(true)}><IconPlus width={18} height={18} /> New project</button>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} style={{ height: 180 }} />)}</div>
      ) : projects.length === 0 ? (
        <EmptyState icon={<IconProjects width={26} height={26} />} title="No projects yet"
          description="Turn won deals into delivery projects and track progress to completion."
          action={<button className="btn btn-primary" onClick={() => setCreating(true)}>Add project</button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => {
            const progress = Math.max(0, Math.min(100, p.progress ?? 0));
            return (
              <div key={p.id} className="card flex flex-col p-5 transition-shadow hover:!shadow-[var(--shadow-md)]">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{p.name}</div>
                    {companyName(p.company_id) && <div className="truncate text-xs text-[var(--muted)]">{companyName(p.company_id)}</div>}
                  </div>
                  {p.status && <Badge tone={STATUS_TONE[p.status] ?? 'neutral'} dot>{p.status.replace('_', ' ')}</Badge>}
                </div>
                {p.description && <p className="mt-2 line-clamp-2 text-sm text-[var(--muted)]">{p.description}</p>}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[var(--muted)]">Progress</span>
                    <span className="font-medium tabular-nums">{progress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                    <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, background: 'linear-gradient(90deg,#6366f1,#8b5cf6)' }} />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--muted)]">
                  <span>{p.budget ? formatCurrency(p.budget) : 'No budget'}</span>
                  <span>{p.end_date ? `Due ${formatDate(p.end_date)}` : 'No deadline'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {creating && <NewProjectModal companies={companies} onClose={() => setCreating(false)} onCreated={(p) => { setProjects((prev) => [p, ...prev]); setCreating(false); }} />}
    </div>
  );
}

function NewProjectModal({ companies, onClose, onCreated }: { companies: Companies[]; onClose: () => void; onCreated: (p: Projects) => void }) {
  const [f, setF] = useState({ name: '', description: '', company_id: '', budget: '', progress: '', start_date: '', end_date: '', status: 'planning' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit() {
    if (!f.name.trim()) { setError('Project name is required.'); return; }
    setBusy(true); setError(null);
    try {
      const p = await api.createProject({
        name: f.name.trim(), description: f.description || undefined, company_id: f.company_id ? Number(f.company_id) : undefined,
        budget: f.budget ? Number(f.budget) : undefined, progress: f.progress ? Number(f.progress) : undefined,
        start_date: f.start_date || undefined, end_date: f.end_date || undefined, status: f.status,
      });
      onCreated(p);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to create project.'); } finally { setBusy(false); }
  }

  return (
    <Modal open onClose={onClose} title="New project"
      footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={submit} disabled={busy}>{busy ? 'Creating…' : 'Create project'}</button></>}>
      <div className="space-y-4">
        <Field label="Project name"><input className="input" value={f.name} onChange={set('name')} placeholder="Acme onboarding" autoFocus /></Field>
        <Field label="Description"><textarea className="input !h-20 py-2" value={f.description} onChange={set('description')} placeholder="Optional summary…" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Client company">
            <select className="input" value={f.company_id} onChange={set('company_id')}>
              <option value="">— None —</option>
              {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select className="input" value={f.status} onChange={set('status')}>
              <option value="planning">Planning</option><option value="active">Active</option><option value="on_hold">On hold</option>
              <option value="completed">Completed</option><option value="cancelled">Cancelled</option>
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Budget (USD)"><input className="input" type="number" value={f.budget} onChange={set('budget')} placeholder="50000" /></Field>
          <Field label="Progress (%)"><input className="input" type="number" min={0} max={100} value={f.progress} onChange={set('progress')} placeholder="0" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Start date"><input className="input" type="date" value={f.start_date} onChange={set('start_date')} /></Field>
          <Field label="End date"><input className="input" type="date" value={f.end_date} onChange={set('end_date')} /></Field>
        </div>
        {error && <div className="rounded-[10px] px-3 py-2 text-sm" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>{error}</div>}
      </div>
    </Modal>
  );
}
