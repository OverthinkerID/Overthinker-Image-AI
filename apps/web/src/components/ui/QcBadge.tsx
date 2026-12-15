'use client';

import * as React from 'react';
import { AlertTriangle, CheckCircle2, Cloud, Cpu, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type QcStatus = 'PASS' | 'WARN' | 'FAIL';

export function QcBadge({
  status,
  label,
  className,
}: {
  status: QcStatus;
  label?: string;
  className?: string;
}) {
  const config = {
    PASS: {
      icon: CheckCircle2,
      classes: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
      defaultLabel: 'PASS',
    },
    WARN: {
      icon: AlertTriangle,
      classes: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
      defaultLabel: 'WARN',
    },
    FAIL: {
      icon: XCircle,
      classes: 'border-red-500/40 bg-red-500/15 text-red-300',
      defaultLabel: 'FAIL',
    },
  }[status];

  const Icon = config.icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        config.classes,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{label || config.defaultLabel}</span>
    </span>
  );
}

export function ExecutionScopeBadge({
  mode,
  className,
}: {
  mode: 'local' | 'cloud';
  className?: string;
}) {
  if (mode === 'local') {
    return (
      <span
        title="Diproses lokal di perangkat Anda (gratis & privat)"
        className={cn(
          'inline-flex items-center gap-1 rounded-full border border-[#A7D487]/40 bg-[#394F29]/25 px-2.5 py-0.5 text-[11px] font-medium text-[#C5DD9E]',
          className
        )}
      >
        <Cpu className="h-3 w-3 shrink-0" />
        <span>Lokal · Gratis</span>
      </span>
    );
  }
  return (
    <span
      title="Memerlukan persetujuan Cloud AI sebelum mengirim aset"
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-200',
        className
      )}
    >
      <Cloud className="h-3 w-3 shrink-0" />
      <span>Cloud · Konsen</span>
    </span>
  );
}
