'use client';

import * as React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { FlatCreativeIllustration } from './FlatGraphicComponents';

export function PageHeader({
  title,
  description,
  badge,
  actions,
}: {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-border/80 pb-5 sm:flex-row sm:items-end">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h1>
          {badge}
        </div>
        {description && <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'primary',
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ComponentType<{ className?: string }>;
  accent?: 'primary' | 'secondary' | 'accent' | 'success';
}) {
  const accentMap = {
    primary: 'bg-[#394F29] text-foreground border-[#A7D487]/35',
    secondary: 'bg-[#6F97B2]/20 text-[#6F97B2] border-[#6F97B2]/40',
    accent: 'bg-[#E5C663]/20 text-[#E5C663] border-[#E5C663]/40',
    success: 'bg-[#A7D487]/20 text-accent border-[#A7D487]/40',
  };
  return (
    <Card className="flat-card">
      <CardContent className="flex items-start justify-between p-5">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="font-mono text-3xl font-medium tabular-nums tracking-tight text-foreground">{value}</p>
          {subtext && <p className="text-xs text-muted-foreground">{subtext}</p>}
        </div>
        {Icon && (
          <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl border', accentMap[accent])}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="border-dashed border-border bg-card">
      <CardContent className="grid items-center gap-6 py-10 sm:grid-cols-12">
        <div className="mx-auto w-full max-w-[220px] sm:col-span-5">
          <FlatCreativeIllustration variant="empty" />
        </div>
        <div className="flex flex-col items-center text-center sm:col-span-7 sm:items-start sm:text-left">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-primary bg-secondary text-accent">
            <Icon className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold text-foreground">{title}</h3>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">{description}</p>
          {action && <div className="mt-5">{action}</div>}
        </div>
      </CardContent>
    </Card>
  );
}

export function LoadingSkeleton({ count = 3, heightClass = 'h-44' }: { count?: number; heightClass?: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cn('animate-pulse rounded-2xl border border-border bg-card/70', heightClass)} />
      ))}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = status.toUpperCase();
  const isOk = ['ACTIVE', 'COMPLETED', 'HEALTHY', 'CONNECTED', 'APPROVED', 'AVAILABLE', 'PASSED'].includes(s);
  const isWarn = ['QUEUED', 'RUNNING', 'PROCESSING', 'WAITING_APPROVAL', 'PENDING', 'DRAFT', 'IN_PROGRESS'].includes(s);
  const isErr = ['FAILED', 'UNREACHABLE', 'ERROR', 'REVOKED', 'CANCELLED', 'REJECTED'].includes(s);

  const cls = isOk
    ? 'border-[#A7D487]/40 bg-[#394F29]/35 text-accent'
    : isWarn
      ? 'border-[#E5C663]/40 bg-[#E5C663]/15 text-[#E5C663]'
      : isErr
        ? 'border-[#D46A5E]/40 bg-[#D46A5E]/15 text-[#D46A5E]'
        : 'border-border bg-muted text-muted-foreground';

  const Icon = isOk ? CheckCircle2 : isWarn ? Clock : isErr ? XCircle : AlertTriangle;

  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', cls)}>
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = true,
  loading = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title}>
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-destructive/30 bg-destructive/15 text-destructive">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant={destructive ? 'destructive' : 'default'}
            size="sm"
            onClick={() => void onConfirm()}
            disabled={loading}
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function ImagePreview({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [errored, setErrored] = React.useState(false);
  if (!src || errored) {
    return (
      <div className={cn('flex items-center justify-center rounded-xl border border-border bg-muted/40 text-xs text-muted-foreground', className)}>
        No preview available
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErrored(true)}
      className={cn('rounded-xl object-contain', className)}
    />
  );
}

export function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="flat-card">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}
