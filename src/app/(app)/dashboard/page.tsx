'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, type StatusAggRow, type PipelineAggRow, type Activities, type PipelineStages } from '@/lib/spala';
import { formatCurrency, formatNumber, formatRelative } from '@/lib/format';
import { Skeleton, EmptyState, Badge } from '@/components/ui';
import { IconMoney, IconTrophy, IconTrend, IconPipeline, IconPlus } from '@/components/icons';

interface Kpis {
  openValue: number; openCount: number;
  wonValue: number; wonCount: number;
  lostValue: number; lostCount: number;
  avgDeal: number; winRate: number;
}

function computeKpis(rows: StatusAggRow[]): Kpis {
  const by = (s: string) => rows.find((r) => r.status === s);
  const open = by('open'), won = by('won'), lost = by('lost');
  const wonCount = won?.deal_count ?? 0;
  const lostCount = lost?.deal_count ?? 0;
  const totalValue = rows.reduce((a, r) => a + (r.total_value ?? 0), 0);
  const totalCount = rows.reduce((a, r) => a + (r.deal_count ?? 0), 0);
  return {
    openValue: open?.total_value ?? 0, openCount: open?.deal_count ?? 0,
    wonValue: won?.total_value ?? 0, wonCount,
    lostValue: lost?.total_value ?? 0, lostCount,
    avgDeal: totalCount ? totalValue / totalCount : 0,
    winRate: wonCount + lostCount ? Math.round((wonCount / (wonCount + lostCount)) * 100) : 0,
  };
}

function KpiCard({ title, value, sub, icon, tone }: { title: string; value: string; sub?: string; icon: React.ReactNode; tone: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--muted)]">{title}</span>
        <span className="grid h-9 w-9 place-items-center rounded-[12px]" style={{ background: `var(--${tone}-soft)`, color: `var(--${tone})` }}>{icon}</span>
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight">{value}</div>
      {sub && <div className="mt-1 text-xs text-[var(--muted)]">{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<StatusAggRow[] | null>(null);
  const [pipeline, setPipeline] = useState<PipelineAggRow[] | null>(null);
  const [stages, setStages] = useState<PipelineStages[]>([]);
  const [activities, setActivities] = useState<Activities[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [s, p, st, a] = await Promise.all([
        api.dashboardSummary(), api.dashboardPipeline(), api.listPipelineStages(), api.listActivities(),
      ]);
      setSummary(s); setPipeline(p); setStages(st); setActivities(a);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { void load(); }, []);

  async function seed() {
    setSeeding(true);
    try { await api.seedPipelineStages(); await load(); } finally { setSeeding(false); }
  }

  const kpis = summary ? computeKpis(summary) : null;
  const stageName = (id: string | number) => stages.find((s) => String(s.id) === String(id))?.name ?? 'Unknown';
  const stageColor = (id: string | number) => stages.find((s) => String(s.id) === String(id))?.color ?? 'var(--primary)';
  const maxStageVal = Math.max(1, ...(pipeline ?? []).map((r) => r.total_value ?? 0));

  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Your sales lifecycle at a glance.</p>
        </div>
        <Link href="/pipeline" className="btn btn-outline">Open pipeline</Link>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} style={{ height: 128 }} />)}
        </div>
      ) : !stages.length ? (
        <EmptyState
          icon={<IconPipeline width={26} height={26} />}
          title="Set up your pipeline"
          description="Seed the default stages (New, Qualified, Proposal, Negotiation, Won, Lost) to start tracking deals."
          action={<button className="btn btn-primary" onClick={seed} disabled={seeding}>{seeding ? 'Setting up…' : 'Create default stages'}</button>}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard title="Open pipeline" value={formatCurrency(kpis!.openValue)} sub={`${formatNumber(kpis!.openCount)} open deals`} icon={<IconPipeline width={18} height={18} />} tone="primary" />
            <KpiCard title="Revenue won" value={formatCurrency(kpis!.wonValue)} sub={`${formatNumber(kpis!.wonCount)} deals won`} icon={<IconTrophy width={18} height={18} />} tone="success" />
            <KpiCard title="Avg deal size" value={formatCurrency(kpis!.avgDeal)} sub="Across all deals" icon={<IconMoney width={18} height={18} />} tone="warning" />
            <KpiCard title="Win rate" value={`${kpis!.winRate}%`} sub={`${formatNumber(kpis!.lostCount)} lost`} icon={<IconTrend width={18} height={18} />} tone="info" />
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            {/* Pipeline overview */}
            <div className="card p-6 lg:col-span-3">
              <h2 className="text-base font-semibold">Pipeline overview</h2>
              <p className="mb-5 mt-0.5 text-sm text-[var(--muted)]">Value by stage</p>
              {(!pipeline || pipeline.length === 0) ? (
                <p className="py-8 text-center text-sm text-[var(--muted)]">No deals yet.</p>
              ) : (
                <div className="space-y-4">
                  {pipeline.map((row) => (
                    <div key={String(row.stage_id)}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 font-medium">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: stageColor(row.stage_id) }} />
                          {stageName(row.stage_id)}
                          <span className="text-[var(--muted-2)]">· {formatNumber(row.deal_count)}</span>
                        </span>
                        <span className="tabular-nums font-medium">{formatCurrency(row.total_value)}</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
                        <div className="h-full rounded-full transition-all" style={{ width: `${((row.total_value ?? 0) / maxStageVal) * 100}%`, background: stageColor(row.stage_id) }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent activity */}
            <div className="card p-6 lg:col-span-2">
              <h2 className="text-base font-semibold">Recent activity</h2>
              <p className="mb-5 mt-0.5 text-sm text-[var(--muted)]">Latest changes in your workspace</p>
              {activities.length === 0 ? (
                <p className="py-8 text-center text-sm text-[var(--muted)]">No activity yet.</p>
              ) : (
                <ul className="space-y-4">
                  {activities.slice(0, 8).map((a) => (
                    <li key={a.id} className="flex gap-3">
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge tone="neutral">{a.type.replace(/_/g, ' ')}</Badge>
                          <span className="text-xs text-[var(--muted-2)]">{formatRelative(a.created_at)}</span>
                        </div>
                        {a.description && <p className="mt-1 truncate text-sm text-[var(--muted)]">{a.description}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
