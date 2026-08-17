'use client';

import { useEffect, useState } from 'react';
import { api, type StatusAggRow, type PipelineAggRow, type SourceAggRow, type LostReasonAggRow, type Deals, type PipelineStages } from '@/lib/spala';
import { formatCurrency, formatNumber } from '@/lib/format';
import { Skeleton, EmptyState } from '@/components/ui';
import { IconReports } from '@/components/icons';

function monthKey(iso?: string) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
function monthLabel(key: string) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

function Panel({ title, subtitle, children, className = '' }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`card p-6 ${className}`}>
      <h2 className="text-base font-semibold">{title}</h2>
      {subtitle && <p className="mb-5 mt-0.5 text-sm text-[var(--muted)]">{subtitle}</p>}
      {!subtitle && <div className="mb-5" />}
      {children}
    </div>
  );
}

function BarList({ rows, color }: { rows: { label: string; value: number; count: number }[]; color: string }) {
  if (!rows.length) return <p className="py-6 text-center text-sm text-[var(--muted)]">No data yet.</p>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="space-y-3.5">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="font-medium capitalize">{r.label} <span className="text-[var(--muted-2)]">· {formatNumber(r.count)}</span></span>
            <span className="tabular-nums font-medium">{formatCurrency(r.value)}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
            <div className="h-full rounded-full transition-all" style={{ width: `${(r.value / max) * 100}%`, background: color }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ReportsPage() {
  const [summary, setSummary] = useState<StatusAggRow[]>([]);
  const [pipeline, setPipeline] = useState<PipelineAggRow[]>([]);
  const [stages, setStages] = useState<PipelineStages[]>([]);
  const [sources, setSources] = useState<SourceAggRow[]>([]);
  const [lost, setLost] = useState<LostReasonAggRow[]>([]);
  const [won, setWon] = useState<Deals[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [s, p, st, src, l, w] = await Promise.all([
          api.dashboardSummary(), api.dashboardPipeline(), api.listPipelineStages(),
          api.reportLeadSources(), api.reportLostReasons(), api.reportWonDeals(),
        ]);
        setSummary(s); setPipeline(p); setStages(st); setSources(src); setLost(l); setWon(w);
      } finally { setLoading(false); }
    })();
  }, []);

  const by = (s: string) => summary.find((r) => r.status === s);
  const wonRow = by('won'), lostRow = by('lost'), openRow = by('open');
  const winRate = (wonRow?.deal_count ?? 0) + (lostRow?.deal_count ?? 0)
    ? Math.round(((wonRow?.deal_count ?? 0) / ((wonRow?.deal_count ?? 0) + (lostRow?.deal_count ?? 0))) * 100) : 0;

  // Revenue over time (won deals by month)
  const byMonth = new Map<string, number>();
  for (const d of won) {
    const k = monthKey(d.closed_at) ?? monthKey(d.updated_at);
    if (k) byMonth.set(k, (byMonth.get(k) ?? 0) + (d.value ?? 0));
  }
  const months = [...byMonth.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const maxMonth = Math.max(1, ...months.map(([, v]) => v));

  const stageName = (id: string | number) => stages.find((s) => String(s.id) === String(id))?.name ?? 'Unknown';
  const stageColor = (id: string | number) => stages.find((s) => String(s.id) === String(id))?.color ?? 'var(--primary)';

  const kpis = [
    { label: 'Revenue won', value: formatCurrency(wonRow?.total_value), sub: `${formatNumber(wonRow?.deal_count ?? 0)} deals` },
    { label: 'Open pipeline', value: formatCurrency(openRow?.total_value), sub: `${formatNumber(openRow?.deal_count ?? 0)} deals` },
    { label: 'Win rate', value: `${winRate}%`, sub: `${formatNumber(lostRow?.deal_count ?? 0)} lost` },
    { label: 'Revenue lost', value: formatCurrency(lostRow?.total_value), sub: `${formatNumber(lostRow?.deal_count ?? 0)} deals` },
  ];

  const hasData = summary.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Revenue, pipeline health, and conversion insights.</p>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} style={{ height: 104 }} />)}</div>
          <Skeleton style={{ height: 300 }} />
        </div>
      ) : !hasData ? (
        <EmptyState icon={<IconReports width={26} height={26} />} title="No report data yet"
          description="Create and close some deals to see revenue and conversion analytics here." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map((k) => (
              <div key={k.label} className="card p-5">
                <div className="text-sm font-medium text-[var(--muted)]">{k.label}</div>
                <div className="mt-2 text-2xl font-semibold tracking-tight">{k.value}</div>
                <div className="mt-1 text-xs text-[var(--muted)]">{k.sub}</div>
              </div>
            ))}
          </div>

          <Panel title="Revenue won over time" subtitle="Closed-won value by month">
            {months.length === 0 ? (
              <p className="py-10 text-center text-sm text-[var(--muted)]">No won deals yet.</p>
            ) : (
              <div className="flex h-56 items-end gap-3 pt-4">
                {months.map(([k, v]) => (
                  <div key={k} className="flex flex-1 flex-col items-center gap-2">
                    <div className="text-xs font-medium tabular-nums text-[var(--muted)]">{formatCurrency(v)}</div>
                    <div className="w-full rounded-t-[8px] transition-all" style={{ height: `${Math.max(4, (v / maxMonth) * 170)}px`, background: 'linear-gradient(180deg,#6366f1,#8b5cf6)' }} />
                    <div className="text-xs text-[var(--muted-2)]">{monthLabel(k)}</div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Pipeline by stage" subtitle="Open value distribution">
              <BarList rows={pipeline.map((r) => ({ label: stageName(r.stage_id), value: r.total_value ?? 0, count: r.deal_count ?? 0 }))} color="var(--primary)" />
              {pipeline.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {pipeline.map((r) => (
                    <span key={String(r.stage_id)} className="badge" style={{ background: 'var(--surface-2)' }}>
                      <span className="h-2 w-2 rounded-full" style={{ background: stageColor(r.stage_id) }} />{stageName(r.stage_id)}
                    </span>
                  ))}
                </div>
              )}
            </Panel>

            <Panel title="Lead sources" subtitle="Where your deals come from">
              <BarList rows={sources.filter((s) => s.source).map((s) => ({ label: s.source || 'Unknown', value: s.total_value ?? 0, count: s.deal_count ?? 0 }))} color="var(--info)" />
            </Panel>
          </div>

          <Panel title="Lost reasons" subtitle="Why deals didn't close">
            <BarList rows={lost.filter((l) => l.lost_reason).map((l) => ({ label: l.lost_reason || 'Unknown', value: l.total_value ?? 0, count: l.deal_count ?? 0 }))} color="var(--danger)" />
          </Panel>
        </>
      )}
    </div>
  );
}
