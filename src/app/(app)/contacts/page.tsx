'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, type Contacts, type Companies } from '@/lib/spala';
import { formatRelative } from '@/lib/format';
import { Avatar, Skeleton, EmptyState, Badge, Modal, Field } from '@/components/ui';
import { IconContacts, IconPlus, IconSearch } from '@/components/icons';

const STATUS_TONE: Record<string, 'neutral' | 'primary' | 'success' | 'warning' | 'danger'> = {
  lead: 'warning', active: 'success', inactive: 'neutral', archived: 'neutral',
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contacts[]>([]);
  const [companies, setCompanies] = useState<Companies[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, co] = await Promise.all([api.listContacts(), api.listCompanies()]);
      setContacts(c); setCompanies(co);
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('new')) setCreating(true); }, []);

  const companyName = (id?: string | number) => companies.find((c) => String(c.id) === String(id))?.name;
  const filtered = contacts.filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase()) || (c.email ?? '').toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Contacts</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{contacts.length} people in your network</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <IconSearch width={16} height={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input className="input !h-10 !w-56 !pl-9" placeholder="Filter contacts…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => setCreating(true)}><IconPlus width={18} height={18} /> New contact</button>
        </div>
      </div>

      {loading ? (
        <div className="card divide-y divide-[var(--border)]">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="p-4"><Skeleton style={{ height: 24 }} /></div>)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<IconContacts width={26} height={26} />} title={q ? 'No matches' : 'No contacts yet'}
          description={q ? 'Try a different search.' : 'Add your first contact to start building relationships.'}
          action={!q && <button className="btn btn-primary" onClick={() => setCreating(true)}>Add contact</button>} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-xs font-medium uppercase tracking-wide text-[var(--muted-2)]">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Company</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Last activity</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b border-[var(--border)] last:border-0 transition-colors hover:bg-[var(--surface-2)]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={c.name} url={c.avatar_url} size={32} />
                        <div>
                          <div className="font-medium">{c.name}</div>
                          {c.job_title && <div className="text-xs text-[var(--muted)]">{c.job_title}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-[var(--muted)]">{companyName(c.company_id) ?? '—'}</td>
                    <td className="px-5 py-3 text-[var(--muted)]">{c.email ?? '—'}</td>
                    <td className="px-5 py-3 text-[var(--muted)]">{c.phone ?? '—'}</td>
                    <td className="px-5 py-3">{c.status ? <Badge tone={STATUS_TONE[c.status] ?? 'neutral'} dot>{c.status}</Badge> : '—'}</td>
                    <td className="px-5 py-3 text-[var(--muted)]">{c.last_activity ? formatRelative(c.last_activity) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {creating && (
        <NewContactModal companies={companies} onClose={() => setCreating(false)}
          onCreated={(c) => { setContacts((prev) => [c, ...prev]); setCreating(false); }} />
      )}
    </div>
  );
}

function NewContactModal({ companies, onClose, onCreated }: { companies: Companies[]; onClose: () => void; onCreated: (c: Contacts) => void }) {
  const [f, setF] = useState({ name: '', email: '', phone: '', job_title: '', company_id: '', status: 'lead' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit() {
    if (!f.name.trim()) { setError('Name is required.'); return; }
    setBusy(true); setError(null);
    try {
      const c = await api.createContact({
        name: f.name.trim(), email: f.email || undefined, phone: f.phone || undefined,
        job_title: f.job_title || undefined, company_id: f.company_id ? Number(f.company_id) : undefined, status: f.status,
      });
      onCreated(c);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to create contact.'); } finally { setBusy(false); }
  }

  return (
    <Modal open onClose={onClose} title="New contact"
      footer={<><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={submit} disabled={busy}>{busy ? 'Creating…' : 'Create contact'}</button></>}>
      <div className="space-y-4">
        <Field label="Full name"><input className="input" value={f.name} onChange={set('name')} placeholder="Jane Cooper" autoFocus /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Email"><input className="input" type="email" value={f.email} onChange={set('email')} placeholder="jane@acme.com" /></Field>
          <Field label="Phone"><input className="input" value={f.phone} onChange={set('phone')} placeholder="+1 555 0100" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Job title"><input className="input" value={f.job_title} onChange={set('job_title')} placeholder="Head of Ops" /></Field>
          <Field label="Company">
            <select className="input" value={f.company_id} onChange={set('company_id')}>
              <option value="">— None —</option>
              {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Status">
          <select className="input" value={f.status} onChange={set('status')}>
            <option value="lead">Lead</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="archived">Archived</option>
          </select>
        </Field>
        {error && <div className="rounded-[10px] px-3 py-2 text-sm" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>{error}</div>}
      </div>
    </Modal>
  );
}
