'use client';

import { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import { API_BASE, responseError } from '@/lib/api';
import { EmptyState, StatusBadge } from '@/components/studio/StudioPrimitives';

interface SharedProject { id: string; projectId: string; project: { id: string; name: string; status: string; industry: string | null }; }

export default function ClientPortalPage() {
  const [projects, setProjects] = useState<SharedProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const ws = typeof window !== 'undefined' ? window.localStorage.getItem('bf_active_workspace') : null;
    fetch(`${API_BASE}/portal/projects`, { credentials: 'include', headers: ws ? { 'x-workspace-id': ws } : {} })
      .then(async (r) => { if (!r.ok) throw new Error(await responseError(r, 'Could not load shared projects.')); return r.json(); })
      .then((res) => { if (!cancelled) setProjects(res?.data || []); })
      .catch((cause) => { if (!cancelled) setError(cause instanceof Error ? cause.message : 'Could not load shared projects.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><Shield className="h-6 w-6 text-primary" /> Client Portal</h1>
        <p className="text-sm text-muted-foreground">Dedicated client review space with strict isolation from internal agency notes, AI credentials, and unshared drafts.</p>
      </div>

      {error && <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>}

      {loading ? <p role="status" className="text-sm text-muted-foreground">Loading shared projects…</p> : projects.length === 0 ? (
        <EmptyState
          icon={Shield}
          title="No shared projects yet"
          description="No client portal projects are currently shared with your account. Agency owners can grant access from the Clients module."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((item) => (
            <div key={item.id} className="rounded-xl border bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="truncate font-semibold" title={item.project.name}>{item.project.name}</h2>
                <StatusBadge status={item.project.status} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{item.project.industry || 'Brand Identity Review'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
