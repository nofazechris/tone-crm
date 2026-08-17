'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, type Deals, type PipelineStages, type Companies, type Contacts } from '@/lib/spala';
import { formatCurrency, formatNumber } from '@/lib/format';
import { Skeleton, EmptyState, PriorityBadge, Modal, Field } from '@/components/ui';
import { IconPipeline, IconPlus } from '@/components/icons';
import { DealDrawer } from '@/components/deal-drawer';

export default function PipelinePage() {
  const [stages, setStages] = useState<PipelineStages[]>([]);
  const [deals, setDeals] = useState<Deals[]>([]);
  const [companies, setCompanies] = useState<Companies[]>([]);
  const [contacts, setContacts] = useState<Contacts[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [dragId, setDragId] = useState<number | null>(null);
  const [overStage, setOverStage] = useState<number | null>(null);
  const [creating, setCreating] = useState<PipelineStages | null>(null);
  const [selected, setSelected] = useState<Deals | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [st, d, c, ct] = await Promise.all([api.listPipelineStages(), api.listDeals(), api.listCompanies(), api.listContacts()]);
      setStages([...st].sort((a, b) => a.position - b.position));
      setDeals(d);
      setCompanies(c);
      setContacts(ct);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('new') && stages.length) {
      setCreating(stages[0]);
    }
  }, [stages]);

  async function seed() {
    setSeeding(true);
    try { await api.seedPipelineStages(); await load(); } finally { setSeeding(false); }
  }

  async function onDrop(stage: PipelineStages) {
    setOverStage(null);
    const id = dragId;
    setDragId(null);
    if (id == null) return;
    const deal = deals.find((d) => d.id === id);
    if (!deal || String(deal.stage_id) === String(stage.id)) return;
    // optimistic
    setDeals((prev) => prev.map((d) => d.id === id ? { ...d, stage_id: stage.id!, status: stage.type === 'won' ? 'won' : stage.type === 'lost' ? 'lost' : 'open' } : d));
    try {
      if (stage.type === 'won') await api.winDeal(id, { stage_id: stage.id! });
      else if (stage.type === 'lost') await api.loseDeal(id, { stage_id: stage.id! });
      else await api.moveDeal(id, { stage_id: stage.id! });
    } catch {
      await load(); // rollback to server truth
    }
  }

  const companyName = (id?: string | number) => companies.find((c) => String(c.id) === String(id))?.name;

  if (loading) {
    return (
      <div className="space-y-7">
        <h1 className="text-2xl font-semibold tracking-tight">Pipeline</h1>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} style={{ height: 360, minWidth: 300, flex: '0 0 300px' }} />)}
        </div>
      </div>
    );
  }

  if (!stages.length) {
    return (
      <div className="space-y-7">
        <h1 className="text-2xl font-semibold tracking-tight">Pipeline</h1>
        <EmptyState
          icon={<IconPipeline width={26} height={26} />}
          title="No pipeline stages yet"
          description="Seed the default stages to start dragging deals through your funnel."
          action={<button className="btn btn-primary" onClick={seed} disabled={seeding}>{seeding ? 'Setting up…' : 'Create default stages'}</button>}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Pipeline</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{formatNumber(deals.length)} deals · drag cards to move stages</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreating(stages[0])}><IconPlus width={18} height={18} /> New deal</button>
      </div>

      <div className="flex flex-1 gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const stageDeals = deals.filter((d) => String(d.stage_id) === String(stage.id));
          const total = stageDeals.reduce((a, d) => a + (d.value ?? 0), 0);
          const isOver = overStage === stage.id;
          return (
            <div
              key={stage.id}
              className="flex w-[300px] shrink-0 flex-col rounded-[var(--radius)] transition-colors"
              style={{ background: isOver ? 'var(--primary-soft)' : 'var(--surface-2)' }}
              onDragOver={(e) => { e.preventDefault(); setOverStage(stage.id!); }}
              onDragLeave={() => setOverStage((s) => (s === stage.id ? null : s))}
              onDrop={() => onDrop(stage)}
            >
              <div className="flex items-center justify-between px-4 pt-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: stage.color ?? 'var(--primary)' }} />
                  <span className="text-sm font-semibold">{stage.name}</span>
                  <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--muted)]">{stageDeals.length}</span>
                </div>
                <button className="btn btn-ghost !h-7 !w-7 !p-0" onClick={() => setCreating(stage)} title="Add deal"><IconPlus width={16} height={16} /></button>
              </div>
              <div className="px-4 pb-2 pt-1 text-xs font-medium text-[var(--muted)]">{formatCurrency(total)}</div>

              <div className="flex-1 space-y-2.5 overflow-y-auto px-3 pb-3">
                {stageDeals.map((deal) => (
                  <div
                    key={deal.id}
                    draggable
                    onDragStart={() => setDragId(deal.id!)}
                    onDragEnd={() => { setDragId(null); setOverStage(null); }}
                    onClick={() => setSelected(deal)}
                    className={`card cursor-grab p-3.5 !shadow-[var(--shadow-sm)] transition-all hover:!shadow-[var(--shadow-md)] active:cursor-grabbing ${dragId === deal.id ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium leading-snug">{deal.name}</span>
                      <PriorityBadge priority={deal.priority} />
                    </div>
                    {companyName(deal.company_id) && <div className="mt-1 truncate text-xs text-[var(--muted)]">{companyName(deal.company_id)}</div>}
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-sm font-semibold tabular-nums">{formatCurrency(deal.value, deal.currency ?? 'USD')}</span>
                      {deal.status && deal.status !== 'open' && (
                        <span className="text-[11px] font-medium uppercase tracking-wide" style={{ color: deal.status === 'won' ? 'var(--success)' : 'var(--danger)' }}>{deal.status}</span>
                      )}
                    </div>
                  </div>
                ))}
                {stageDeals.length === 0 && (
                  <div className="rounded-[12px] border border-dashed border-[var(--border-strong)] py-6 text-center text-xs text-[var(--muted-2)]">Drop deals here</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {creating && (
        <NewDealModal
          stage={creating}
          stages={stages}
          companies={companies}
          onClose={() => setCreating(null)}
          onCreated={(d) => { setDeals((prev) => [d, ...prev]); setCreating(null); }}
        />
      )}

      {selected && (
        <DealDrawer
          deal={selected}
          stages={stages}
          companies={companies}
          contacts={contacts}
          onClose={() => setSelected(null)}
          onChanged={(d) => { setDeals((prev) => prev.map((x) => (x.id === d.id ? d : x))); setSelected(d); }}
          onDeleted={(id) => { setDeals((prev) => prev.filter((x) => x.id !== id)); setSelected(null); }}
        />
      )}
    </div>
  );
}

function NewDealModal({ stage, stages, companies, onClose, onCreated }: {
  stage: PipelineStages; stages: PipelineStages[]; companies: Companies[];
  onClose: () => void; onCreated: (d: Deals) => void;
}) {
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [priority, setPriority] = useState('medium');
  const [stageId, setStageId] = useState<number>(stage.id!);
  const [companyId, setCompanyId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!name.trim()) { setError('Deal name is required.'); return; }
    setBusy(true); setError(null);
    try {
      const deal = await api.createDeal({
        name: name.trim(),
        stage_id: stageId,
        value: value ? Number(value) : undefined,
        priority,
        company_id: companyId ? Number(companyId) : undefined,
      });
      onCreated(deal);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create deal.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open onClose={onClose} title="New deal"
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={submit} disabled={busy}>{busy ? 'Creating…' : 'Create deal'}</button>
      </>}>
      <div className="space-y-4">
        <Field label="Deal name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Acme Corp — Annual plan" autoFocus /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Value (USD)"><input className="input" type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="10000" /></Field>
          <Field label="Priority">
            <select className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Stage">
            <select className="input" value={stageId} onChange={(e) => setStageId(Number(e.target.value))}>
              {stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Company">
            <select className="input" value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
              <option value="">— None —</option>
              {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </div>
        {error && <div className="rounded-[10px] px-3 py-2 text-sm" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>{error}</div>}
      </div>
    </Modal>
  );
}
