'use client';
import { CustomSelect } from '@/components/ui/CustomSelect';

import { useEffect, useState } from 'react';
import { Building2, Plus, Settings2, Archive } from 'lucide-react';
import { API_BASE, responseError } from '@/lib/api';
import { DataTable } from '@/components/ui/DataTable';

interface Workspace { id: string; name: string; slug: string; type: string; role: string; isArchived: boolean; settings?: { aiMode: string; defaultProvider: string; storageProvider: string }; }
interface ActivityItem { id: string; action: string; summary: string; createdAt: string; }

export default function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [name, setName] = useState('');
  const [type, setType] = useState<'PERSONAL' | 'AGENCY' | 'COMPANY' | 'CLIENT'>('AGENCY');
  const [msg, setMsg] = useState('');
  const [activeWorkspaceId, setActiveWorkspaceId] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const headers = () => {
    const ws = typeof window !== 'undefined' ? window.localStorage.getItem('bf_active_workspace') : null;
    return { 'Content-Type': 'application/json', ...(ws ? { 'x-workspace-id': ws } : {}) };
  };

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [wRes, aRes] = await Promise.all([
        fetch(`${API_BASE}/workspaces`, { credentials: 'include', headers: headers() }),
        fetch(`${API_BASE}/workspaces/current/activity`, { credentials: 'include', headers: headers() }),
      ]);
      if (!wRes.ok) throw new Error(await responseError(wRes, 'Could not load workspaces.'));
      if (!aRes.ok) throw new Error(await responseError(aRes, 'Could not load workspace activity.'));
      const [workspacesPayload, activityPayload] = await Promise.all([wRes.json(), aRes.json()]);
      setWorkspaces(workspacesPayload.data || []);
      setActivity(activityPayload.data || []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load workspace data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { setActiveWorkspaceId(window.localStorage.getItem('bf_active_workspace') || ''); load(); }, []);

  const createWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(''); setError(''); setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/workspaces`, { method: 'POST', credentials: 'include', headers: headers(), body: JSON.stringify({ name, type }) });
      if (!res.ok) throw new Error(await responseError(res, 'Failed to create workspace.'));
      const json = await res.json();
      setName('');
      setMsg(`Workspace "${json.data.name}" created.`);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Failed to create workspace.');
    } finally { setBusy(false); }
  };

  const switchWs = async (id: string) => {
    setError(''); setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/workspaces/${encodeURIComponent(id)}/switch`, { method: 'POST', credentials: 'include' });
      if (!res.ok) throw new Error(await responseError(res, 'Could not switch workspace.'));
      window.localStorage.setItem('bf_active_workspace', id);
      setActiveWorkspaceId(id);
      window.location.reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not switch workspace.');
    } finally { setBusy(false); }
  };

  const archiveWs = async () => {
    setError(''); setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/workspaces/current`, { method: 'PATCH', credentials: 'include', headers: headers(), body: JSON.stringify({ isArchived: true }) });
      if (!res.ok) throw new Error(await responseError(res, 'Could not archive workspace.'));
      setMsg('Current workspace archived.');
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not archive workspace.');
    } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Workspaces</h1>
          <p className="text-sm text-muted-foreground">Manage Personal, Agency, Company, and Client workspaces with strict tenant isolation.</p>
        </div>
      </div>

      {msg && <div role="status" className="rounded-md border border-primary/40 bg-primary/10 px-4 py-2 text-sm">{msg}</div>}
      {error && <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>}

      <form onSubmit={createWorkspace} className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-4">
        <input aria-label="New workspace name" value={name} onChange={(e) => setName(e.target.value)} placeholder="New workspace name..." required className="sm:col-span-2 rounded-md border bg-background px-3 py-2 text-sm" />
        <CustomSelect aria-label="Workspace type" value={type} onChange={(e) => setType(e.target.value as typeof type)} className="rounded-md border bg-background px-3 py-2 text-sm">
          <option value="PERSONAL">Personal</option>
          <option value="AGENCY">Agency</option>
          <option value="COMPANY">Company</option>
          <option value="CLIENT">Client</option>
        </CustomSelect>
        <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
          <Plus className="h-4 w-4" /> Create Workspace
        </button>
      </form>

      <DataTable loading={loading} rows={workspaces} getRowKey={(workspace) => workspace.id} getSearchText={(workspace) => `${workspace.name} ${workspace.slug} ${workspace.type} ${workspace.role}`} searchPlaceholder="Search workspaces..." columns={[
        { key: 'workspace', header: 'Workspace', sortValue: (workspace) => workspace.name, render: (workspace) => <span className="flex items-center gap-2 font-medium"><Building2 className="h-4 w-4 text-primary" />{workspace.name}</span> },
        { key: 'type', header: 'Type / role', sortValue: (workspace) => workspace.type, render: (workspace) => `${workspace.type} · ${workspace.role}` },
        { key: 'settings', header: 'AI / storage', render: (workspace) => workspace.settings ? <span className="text-xs"><Settings2 className="mr-1 inline h-3.5 w-3.5" />{workspace.settings.aiMode} · {workspace.settings.storageProvider}</span> : '—' },
        { key: 'state', header: 'State', render: (workspace) => workspace.isArchived ? 'Archived' : workspace.id === activeWorkspaceId ? 'Active' : 'Available' },
        { key: 'actions', header: 'Actions', render: (workspace) => <div className="flex flex-wrap gap-2"><button type="button" disabled={busy || workspace.id === activeWorkspaceId || workspace.isArchived} onClick={() => void switchWs(workspace.id)} className="min-h-11 rounded-lg bg-primary/15 px-3 text-xs font-medium text-primary disabled:opacity-50">{workspace.id === activeWorkspaceId ? 'Active' : 'Switch'}</button>{workspace.id === activeWorkspaceId && <button type="button" disabled={busy} onClick={() => void archiveWs()} className="inline-flex min-h-11 items-center gap-1 rounded-lg border px-3 text-xs text-muted-foreground hover:text-foreground disabled:opacity-50"><Archive className="h-3.5 w-3.5" />Archive</button>}</div> },
      ]} />

      <section className="rounded-xl border bg-card p-5">
        <h2 className="mb-3 text-base font-semibold">Workspace Activity History</h2>
        {loading ? <p className="text-sm text-muted-foreground">Loading workspace activity…</p> : <div className="space-y-2 text-xs">
          {activity.length === 0 ? <p className="text-muted-foreground">No activity recorded yet.</p> : activity.map((a) => (
            <div key={a.id} className="flex items-center justify-between border-b pb-1.5 last:border-0">
              <span><strong>{a.action}</strong> — {a.summary}</span>
              <time dateTime={a.createdAt} className="font-mono tabular-nums text-muted-foreground">{new Date(a.createdAt).toLocaleString()}</time>
            </div>
          ))}
        </div>}
      </section>
    </div>
  );
}
