'use client';

import { useEffect, useState } from 'react';
import { api, type PipelineStages, type IntegrationSettings, type UpdateIntegrationsInput } from '@/lib/spala';
import { useAuth } from '@/lib/auth';
import { Avatar, Field, Badge, Skeleton, ConfirmDialog } from '@/components/ui';
import { IconSettings, IconInbox, IconBell, IconCheck } from '@/components/icons';

type Section = 'profile' | 'pipeline' | 'integrations' | 'appearance';

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const [section, setSection] = useState<Section>('profile');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Manage your profile, pipeline, and preferences.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[200px_1fr]">
        <nav className="flex gap-1 lg:flex-col">
          {([['profile', 'Profile'], ['pipeline', 'Pipeline stages'], ['integrations', 'Integrations'], ['appearance', 'Appearance']] as [Section, string][]).map(([key, label]) => (
            <button key={key} onClick={() => setSection(key)}
              className={`rounded-[12px] px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${section === key ? 'bg-[var(--primary-soft)] text-[var(--primary)]' : 'text-[var(--muted)] hover:bg-[var(--surface-2)]'}`}>
              {label}
            </button>
          ))}
        </nav>

        <div>
          {section === 'profile' && user && <ProfileForm key={user.id} onSaved={setUser} />}
          {section === 'pipeline' && <PipelineStagesSettings />}
          {section === 'integrations' && <IntegrationsSettings />}
          {section === 'appearance' && <AppearanceSettings />}
        </div>
      </div>
    </div>
  );
}

function ProfileForm({ onSaved }: { onSaved: (u: import('@/lib/spala').Users) => void }) {
  const { user } = useAuth();
  const [f, setF] = useState({
    name: user?.name ?? '', job_title: user?.job_title ?? '', phone: user?.phone ?? '',
    timezone: user?.timezone ?? '', language: user?.language ?? '',
  });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => { setF({ ...f, [k]: e.target.value }); setSaved(false); };

  async function save() {
    setBusy(true); setError(null);
    try {
      const updated = await api.updateMe({
        name: f.name || undefined, job_title: f.job_title || undefined, phone: f.phone || undefined,
        timezone: f.timezone || undefined, language: f.language || undefined,
      });
      onSaved(updated); setSaved(true);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to save.'); } finally { setBusy(false); }
  }

  return (
    <div className="card max-w-lg p-6">
      <div className="mb-6 flex items-center gap-4">
        <Avatar name={f.name || user?.name} url={user?.avatar_url} size={56} />
        <div>
          <div className="font-semibold">{f.name || user?.name}</div>
          <div className="text-sm text-[var(--muted)]">{user?.email}</div>
          <div className="mt-1"><Badge tone="primary">{user?.role?.replace('_', ' ')}</Badge></div>
        </div>
      </div>
      <div className="space-y-4">
        <Field label="Full name"><input className="input" value={f.name} onChange={set('name')} /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Job title"><input className="input" value={f.job_title} onChange={set('job_title')} placeholder="Account Executive" /></Field>
          <Field label="Phone"><input className="input" value={f.phone} onChange={set('phone')} placeholder="+1 555 0100" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Timezone"><input className="input" value={f.timezone} onChange={set('timezone')} placeholder="America/New_York" /></Field>
          <Field label="Language"><input className="input" value={f.language} onChange={set('language')} placeholder="English" /></Field>
        </div>
        {error && <div className="rounded-[10px] px-3 py-2 text-sm" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>{error}</div>}
        <div className="flex items-center gap-3 pt-1">
          <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
          {saved && <span className="text-sm text-[var(--success)]">Saved ✓</span>}
        </div>
      </div>
    </div>
  );
}

function PipelineStagesSettings() {
  const [stages, setStages] = useState<PipelineStages[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    try { setStages([...(await api.listPipelineStages())].sort((a, b) => a.position - b.position)); } finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function add() {
    if (!name.trim()) return;
    setBusy(true);
    try {
      const pos = stages.length ? Math.max(...stages.map((s) => s.position)) + 1 : 1;
      await api.createPipelineStage({ name: name.trim(), position: pos });
      setName(''); await load();
    } finally { setBusy(false); }
  }
  async function confirmRemove() {
    if (pendingDelete == null) return;
    setBusy(true);
    try { await api.deletePipelineStage(pendingDelete); setPendingDelete(null); await load(); } finally { setBusy(false); }
  }

  return (
    <div className="card max-w-lg p-6">
      <h2 className="text-base font-semibold">Pipeline stages</h2>
      <p className="mb-5 mt-0.5 text-sm text-[var(--muted)]">The columns of your kanban board.</p>
      {loading ? <Skeleton style={{ height: 200 }} /> : (
        <>
          <ul className="mb-4 space-y-2">
            {stages.map((s) => (
              <li key={s.id} className="flex items-center gap-3 rounded-[12px] border border-[var(--border)] px-3 py-2.5">
                <span className="h-3 w-3 rounded-full" style={{ background: s.color ?? 'var(--primary)' }} />
                <span className="text-sm font-medium">{s.name}</span>
                <Badge tone={s.type === 'won' ? 'success' : s.type === 'lost' ? 'danger' : 'neutral'}>{s.type}</Badge>
                <button className="ml-auto text-xs font-medium text-[var(--danger)] hover:underline" onClick={() => setPendingDelete(s.id!)}>Remove</button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="New stage name" onKeyDown={(e) => e.key === 'Enter' && add()} />
            <button className="btn btn-primary" onClick={add} disabled={busy}>Add</button>
          </div>
        </>
      )}
      <ConfirmDialog
        open={pendingDelete != null}
        title="Delete pipeline stage"
        message="Deals in this stage keep their stage_id, but the column disappears from your board."
        confirmLabel="Delete stage"
        busy={busy}
        onConfirm={confirmRemove}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

function Switch({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-[12px] border border-[var(--border)] px-4 py-3 text-left transition-colors hover:bg-[var(--surface-2)]">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {desc && <span className="mt-0.5 block text-xs text-[var(--muted)]">{desc}</span>}
      </span>
      <span className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${checked ? 'bg-[var(--primary)]' : 'bg-[var(--border-strong)]'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

function IntegrationsSettings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testMsg, setTestMsg] = useState<string | null>(null);
  const [slackConfigured, setSlackConfigured] = useState(false);
  const [webhookInput, setWebhookInput] = useState('');
  const [f, setF] = useState<IntegrationSettings>({
    slack_enabled: false, email_enabled: false, on_deal_won: true, on_deal_lost: true, notify_email: '',
  });

  useEffect(() => {
    let active = true;
    api.getIntegrations()
      .then((s) => {
        if (!active) return;
        setF({
          slack_enabled: !!s.slack_enabled, email_enabled: !!s.email_enabled,
          on_deal_won: s.on_deal_won ?? true, on_deal_lost: s.on_deal_lost ?? true,
          notify_email: s.notify_email ?? '',
        });
        setSlackConfigured(!!s.slack_configured);
      })
      .catch(() => { /* backend (phase 9) not live yet — keep defaults */ })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const upd = (patch: Partial<IntegrationSettings>) => { setF((p) => ({ ...p, ...patch })); setSaved(false); };

  async function save() {
    setBusy(true); setError(null); setSaved(false);
    try {
      const body: UpdateIntegrationsInput = {
        slack_enabled: f.slack_enabled, email_enabled: f.email_enabled,
        notify_email: f.notify_email || undefined,
        on_deal_won: f.on_deal_won, on_deal_lost: f.on_deal_lost,
      };
      if (webhookInput.trim()) body.slack_webhook_url = webhookInput.trim();
      const s = await api.updateIntegrations(body);
      setSlackConfigured(!!s.slack_configured || !!webhookInput.trim());
      setWebhookInput(''); setSaved(true);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to save.'); } finally { setBusy(false); }
  }

  async function sendTest() {
    setTestMsg(null); setBusy(true);
    try { await api.testIntegrations(); setTestMsg('Test sent ✓'); }
    catch (e) { setTestMsg(e instanceof Error ? e.message : 'Test failed — is it configured?'); }
    finally { setBusy(false); }
  }

  if (loading) return <div className="card max-w-lg p-6"><Skeleton style={{ height: 320 }} /></div>;

  return (
    <div className="max-w-lg space-y-6">
      {/* Slack */}
      <div className="card p-6">
        <div className="mb-1 flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--primary-soft)] text-sm font-bold text-[var(--primary)]">#</span>
          <h2 className="text-base font-semibold">Slack</h2>
          {slackConfigured && <Badge tone="success">Connected</Badge>}
        </div>
        <p className="mb-4 text-sm text-[var(--muted)]">Post deal notifications to a Slack channel via an Incoming Webhook.</p>
        <div className="space-y-4">
          <Switch checked={!!f.slack_enabled} onChange={(v) => upd({ slack_enabled: v })} label="Send notifications to Slack" />
          <Field label="Incoming Webhook URL">
            <input className="input" type="url" value={webhookInput}
              onChange={(e) => { setWebhookInput(e.target.value); setSaved(false); }}
              placeholder={slackConfigured ? '••••••••••  saved — enter a new URL to replace' : 'https://hooks.slack.com/services/…'} />
          </Field>
          <p className="text-xs text-[var(--muted-2)]">Create one in Slack → Apps → Incoming Webhooks. Stored securely and never shown again.</p>
          <div className="flex items-center gap-3">
            <button className="btn btn-outline !h-9" onClick={sendTest} disabled={busy || (!slackConfigured && !webhookInput.trim())}>Send test</button>
            {testMsg && <span className="text-sm text-[var(--muted)]">{testMsg}</span>}
          </div>
        </div>
      </div>

      {/* Email */}
      <div className="card p-6">
        <div className="mb-1 flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--primary-soft)] text-[var(--primary)]"><IconInbox width={18} height={18} /></span>
          <h2 className="text-base font-semibold">Email</h2>
        </div>
        <p className="mb-4 text-sm text-[var(--muted)]">Get the same notifications by email.</p>
        <div className="space-y-4">
          <Switch checked={!!f.email_enabled} onChange={(v) => upd({ email_enabled: v })} label="Send notifications by email" />
          <Field label="Send to">
            <input className="input" type="email" value={f.notify_email ?? ''} onChange={(e) => upd({ notify_email: e.target.value })} placeholder={user?.email ?? 'you@company.com'} />
          </Field>
          <p className="text-xs text-[var(--muted-2)]">Leave blank to use your account email{user?.email ? ` (${user.email})` : ''}.</p>
        </div>
      </div>

      {/* Events */}
      <div className="card p-6">
        <div className="mb-1 flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--primary-soft)] text-[var(--primary)]"><IconBell width={18} height={18} /></span>
          <h2 className="text-base font-semibold">Events</h2>
        </div>
        <p className="mb-4 text-sm text-[var(--muted)]">Choose which activity sends a notification.</p>
        <div className="space-y-2.5">
          <Switch checked={!!f.on_deal_won} onChange={(v) => upd({ on_deal_won: v })} label="Deal won" />
          <Switch checked={!!f.on_deal_lost} onChange={(v) => upd({ on_deal_lost: v })} label="Deal lost" />
        </div>
      </div>

      {error && <div className="rounded-[10px] px-3 py-2 text-sm" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>{error}</div>}
      <div className="flex items-center gap-3">
        <button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save integrations'}</button>
        {saved && <span className="flex items-center gap-1 text-sm text-[var(--success)]"><IconCheck width={16} height={16} /> Saved</span>}
      </div>
    </div>
  );
}

function AppearanceSettings() {
  return (
    <div className="card max-w-lg p-6">
      <h2 className="text-base font-semibold">Appearance</h2>
      <p className="mb-5 mt-0.5 text-sm text-[var(--muted)]">Tone CRM follows your system light/dark preference automatically.</p>
      <div className="flex items-center gap-3 rounded-[12px] border border-[var(--border)] p-4 text-sm text-[var(--muted)]">
        <IconSettings width={20} height={20} />
        Theme is synced with your OS setting. A manual toggle is coming soon.
      </div>
    </div>
  );
}
