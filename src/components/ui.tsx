'use client';

import { useEffect, useRef, useState } from 'react';
import { initials, colorFromString } from '@/lib/format';
import { IconX } from './icons';

export function Avatar({ name, url, size = 32 }: { name?: string; url?: string; size?: number }) {
  const bg = colorFromString(name ?? '?');
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={name ?? ''} width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span
      className="inline-grid place-items-center rounded-full font-medium text-white"
      style={{ width: size, height: size, background: bg, fontSize: size * 0.4 }}
    >
      {initials(name)}
    </span>
  );
}

const TONES: Record<string, { bg: string; fg: string }> = {
  neutral: { bg: 'var(--surface-2)', fg: 'var(--muted)' },
  primary: { bg: 'var(--primary-soft)', fg: 'var(--primary)' },
  success: { bg: 'var(--success-soft)', fg: 'var(--success)' },
  warning: { bg: 'var(--warning-soft)', fg: 'var(--warning)' },
  danger: { bg: 'var(--danger-soft)', fg: 'var(--danger)' },
};

export function Badge({ children, tone = 'neutral', dot }: { children: React.ReactNode; tone?: keyof typeof TONES; dot?: boolean }) {
  const t = TONES[tone];
  return (
    <span className="badge" style={{ background: t.bg, color: t.fg }}>
      {dot && <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.fg }} />}
      {children}
    </span>
  );
}

const PRIORITY_TONE: Record<string, keyof typeof TONES> = {
  low: 'neutral', medium: 'primary', high: 'warning', urgent: 'danger',
};
export function PriorityBadge({ priority }: { priority?: string }) {
  if (!priority) return null;
  return <Badge tone={PRIORITY_TONE[priority] ?? 'neutral'} dot>{priority}</Badge>;
}

export function Skeleton({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={`skeleton ${className}`} style={style} />;
}

export function EmptyState({ title, description, action, icon }: {
  title: string; description?: string; action?: React.ReactNode; icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--radius)] border border-dashed border-[var(--border-strong)] px-6 py-16 text-center">
      {icon && <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--muted)]">{icon}</div>}
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-[var(--muted)]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, wide }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm sm:p-8" onClick={onClose}>
      <div
        className={`card animate-in mt-10 w-full ${wide ? 'max-w-2xl' : 'max-w-md'} !rounded-[var(--radius-lg)] !shadow-[var(--shadow-lg)]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <h2 className="text-base font-semibold">{title}</h2>
          <button className="btn btn-ghost !h-8 !w-8 !p-0" onClick={onClose} aria-label="Close"><IconX width={18} height={18} /></button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-[var(--border)] px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  tone = 'danger', prompt, placeholder, defaultValue = '', busy = false,
  onConfirm, onCancel,
}: {
  open: boolean;
  title: string;
  message?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  /** When true, shows a text field and passes its value to onConfirm. */
  prompt?: boolean;
  placeholder?: string;
  defaultValue?: string;
  busy?: boolean;
  onConfirm: (value?: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset the field each time the dialog opens, and focus it.
  useEffect(() => {
    if (!open) return;
    setValue(defaultValue);
    const t = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(t);
  }, [open, defaultValue]);

  const confirm = () => onConfirm(prompt ? value : undefined);

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onCancel} disabled={busy}>{cancelLabel}</button>
          <button
            className={`btn ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}`}
            onClick={confirm}
            disabled={busy}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </>
      }
    >
      {message && <p className="text-sm leading-relaxed text-[var(--muted)]">{message}</p>}
      {prompt && (
        <input
          ref={inputRef}
          className={`input ${message ? 'mt-4' : ''}`}
          value={value}
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') confirm(); }}
        />
      )}
    </Modal>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="label">{label}</span>
      {children}
    </div>
  );
}
