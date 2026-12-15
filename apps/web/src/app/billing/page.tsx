'use client';

import { useEffect, useState } from 'react';
import { CreditCard, Gauge } from 'lucide-react';
import { API_BASE, responseError } from '@/lib/api';
import { DataTable } from '@/components/ui/DataTable';

interface UsageSummary { totals: Record<string, number>; storageMb: number; warnings: string[]; plan: { name: string; code: string; aiImageQuota: number; storageQuotaMb: number } | null; }
interface Plan { id: string; code: string; name: string; description: string | null; monthlyPriceCents: number; currency: string; projectLimit: number; memberLimit: number; aiImageQuota: number; storageQuotaMb: number; }

export default function BillingPage() {
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const ws = typeof window !== 'undefined' ? window.localStorage.getItem('bf_active_workspace') : null;
    const h: Record<string, string> = ws ? { 'x-workspace-id': ws } : {};
    Promise.all([
      fetch(`${API_BASE}/usage/summary`, { credentials: 'include', headers: h }),
      fetch(`${API_BASE}/billing/plans`, { credentials: 'include' }),
    ]).then(async ([usageResponse, plansResponse]) => {
      if (!usageResponse.ok) throw new Error(await responseError(usageResponse, 'Could not load usage summary.'));
      if (!plansResponse.ok) throw new Error(await responseError(plansResponse, 'Could not load billing plans.'));
      const [u, p] = await Promise.all([usageResponse.json(), plansResponse.json()]);
      if (!cancelled) { setUsage(u?.data || null); setPlans(p?.data || []); }
    }).catch((cause) => {
      if (!cancelled) setError(cause instanceof Error ? cause.message : 'Could not load billing information.');
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Usage & Billing</h1>
        <p className="text-sm text-muted-foreground">Monitor workspace AI/storage usage and configurable subscription entitlements.</p>
      </div>

      {error && <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>}
      {loading && <p role="status" className="text-sm text-muted-foreground">Loading workspace usage and plans…</p>}

      {usage && (
        <section className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border bg-card p-4">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Gauge className="h-3.5 w-3.5" /> AI Image Gens</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">{usage.totals.AI_IMAGE_GEN || 0}</div>
            {usage.plan && usage.plan.aiImageQuota > 0 && (
              <div className="mt-2 space-y-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.min(100, Math.round(((usage.totals.AI_IMAGE_GEN || 0) / usage.plan.aiImageQuota) * 100))}%` }}
                  />
                </div>
                <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {usage.totals.AI_IMAGE_GEN || 0} / {usage.plan.aiImageQuota} quota
                </div>
              </div>
            )}
          </div>
          <div className="rounded-xl border bg-card p-4"><div className="text-xs text-muted-foreground">AI Text Gens</div><div className="mt-1 font-mono text-2xl font-semibold tabular-nums">{usage.totals.AI_TEXT_GEN || 0}</div></div>
          <div className="rounded-xl border bg-card p-4">
            <div className="text-xs text-muted-foreground">Storage Used</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">{usage.storageMb} MB</div>
            {usage.plan && usage.plan.storageQuotaMb > 0 && (
              <div className="mt-2 space-y-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.min(100, Math.round((usage.storageMb / usage.plan.storageQuotaMb) * 100))}%` }}
                  />
                </div>
                <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {usage.storageMb} / {usage.plan.storageQuotaMb} MB
                </div>
              </div>
            )}
          </div>
          <div className="rounded-xl border bg-card p-4"><div className="flex items-center gap-1.5 text-xs text-muted-foreground"><CreditCard className="h-3.5 w-3.5" /> Active Plan</div><div className="mt-1 text-xl font-semibold">{usage.plan?.name || 'Local Studio'}</div></div>
        </section>
      )}

      <section className="rounded-xl border bg-card p-5">
        <h2 className="mb-3 font-semibold">Configured Subscription Plans</h2>
        {loading ? <p className="text-xs text-muted-foreground">Loading plans…</p> : plans.length === 0 && !error ? (
          <p className="text-xs text-muted-foreground">No subscription plans configured yet. Platform admins can configure plans via the Admin API without hardcoded pricing.</p>
        ) : (
          <DataTable rows={plans} getRowKey={(plan) => plan.id} getSearchText={(plan) => `${plan.name} ${plan.code} ${plan.description || ''}`} searchPlaceholder="Search subscription plans..." columns={[
            { key: 'plan', header: 'Plan', sortValue: (plan) => plan.name, render: (plan) => <span className="font-medium">{plan.name} <span className="text-muted-foreground">({plan.code})</span></span> },
            { key: 'price', header: 'Monthly price', sortValue: (plan) => plan.monthlyPriceCents, render: (plan) => <span className="font-mono tabular-nums">{(plan.monthlyPriceCents / 100).toFixed(2)} {plan.currency}</span> },
            { key: 'projects', header: 'Projects', render: (plan) => <span className="font-mono tabular-nums">{plan.projectLimit}</span> },
            { key: 'members', header: 'Members', render: (plan) => <span className="font-mono tabular-nums">{plan.memberLimit}</span> },
            { key: 'quota', header: 'AI / storage', render: (plan) => <span className="font-mono tabular-nums">{plan.aiImageQuota} images · {plan.storageQuotaMb} MB</span> },
          ]} />
        )}
      </section>
    </div>
  );
}
