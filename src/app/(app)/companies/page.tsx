'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, type Companies } from '@/lib/spala';
import { formatCurrency, formatNumber } from '@/lib/format';
import { Avatar, Skeleton, EmptyState, Badge, Modal, Field } from '@/components/ui';
import { IconCompanies, IconPlus, IconSearch } from '@/components/icons';

const STATUS_TONE: Record<string, 'neutral' | 'primary' | 'success' | 'warning' | 'danger'> = {
  prospect: 'warning', active: 'primary', customer: 'success', churned: 'danger',
};

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Companies[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { setCompanies(await api.listCompanies()); } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('new')) setCreating(true); }, []);

  const filtered = companies.filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase()) || (c.industry ?? '').toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Companies</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{companies.length} organizations</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <IconSearch width={16} height={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input className="input !h-10 !w-56 !pl-9" placeholder="Filter companies…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => setCreating(true)}><IconPlus width={18} height={18} /> New company</button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} style={{ height: 140 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<IconCompanies width={26} height={26} />} title={q ? 'No matches' : 'No companies yet'}
          description={q ? 'Try a different search.' : 'Add the organizations you sell to.'}
          action={!q && <button className="btn btn-primary" onClick={() => setCreating(true)}>Add company</button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <div key={c.id} className="card p-5 transition-shadow hover:!shadow-[var(--shadow-md)]">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar name={c.name} url={c.logo_url} size={40} />
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{c.name}</div>
                    <div className="truncate text-xs text-[var(--muted)]">{c.industry ?? 'No industry'}</div>
                  </div>
                </div>
                {c.status && <Badge tone={STATUS_TONE[c.status] ?? 'neutral'} dot>{c.status}</Badge>}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-xs text-[var(--muted-2)]">Employees</div>
                  <div className="font-medium">{c.employees ? formatNumber(c.employees) : '—'}</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--muted-2)]">Revenue</div>
                  <div className="font-medium">{c.revenue ? formatCurrency(c.revenue) : '—'}</div>
                </div>
              </div>
              {c.website && <a href={c.website.startsWith('http') ? c.website : `https://${c.website}`} target="_blank" rel="noreferrer"
                className="mt-3 block truncate text-xs text-[var(--primary)] hover:underline">{c.website}</a>}
            </div>
          ))}
        </div>
      )}

      {creating && <NewCompanyModal onClose={() => setCreating(false)} onCreated={(c) => { setCompanies((prev) => [c, ...prev]); setCreating(false); }} />}
    </div>
  );
}

function NewCompanyModal({ onClose, onCreated }: { onClose: () => void; onCreated: (c: Companies) => void }) {
  const [f, setF] = useState({ name: '', industry: '', website: '', employees: '', revenue: '', status: 'prospect' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit() {
    if (!f.name.trim()) { setError('Company name is required.'); return; }
    setBusy(true); setError(null);
    try {
      const c = await api.createCompany({
        name: f.name.trim(), industry: f.industry || undefined, website: f.website || undefined,
        employees: f.employees ? Number(f.employees) : undefined, revenue: f.revenue ? Number(f.revenue) : undefined, status: f.status,
      });
      onCreated(c);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to create company.'); } finally { setBusy(false); }
  }

  return (
    <Modal open onClose={onClose} title="New company"
      footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={submit} disabled={busy}>{busy ? 'Creating…' : 'Create company'}</button></>}>
      <div className="space-y-4">
        <Field label="Company name"><input className="input" value={f.name} onChange={set('name')} placeholder="Acme Corp" autoFocus /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Industry"><input className="input" value={f.industry} onChange={set('industry')} placeholder="SaaS" /></Field>
          <Field label="Website"><input className="input" value={f.website} onChange={set('website')} placeholder="acme.com" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Employees"><input className="input" type="number" value={f.employees} onChange={set('employees')} placeholder="120" /></Field>
          <Field label="Annual revenue"><input className="input" type="number" value={f.revenue} onChange={set('revenue')} placeholder="5000000" /></Field>
        </div>
        <Field label="Status">
          <select className="input" value={f.status} onChange={set('status')}>
            <option value="prospect">Prospect</option><option value="active">Active</option><option value="customer">Customer</option><option value="churned">Churned</option>
          </select>
        </Field>
        {error && <div className="rounded-[10px] px-3 py-2 text-sm" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>{error}</div>}
      </div>
    </Modal>
  );
}
