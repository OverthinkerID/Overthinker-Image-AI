'use client';

import { useEffect, useState } from 'react';
import { Plus, UserCheck } from 'lucide-react';
import { API_BASE, responseError } from '@/lib/api';
import { DataTable } from '@/components/ui/DataTable';

interface ClientItem { id: string; name: string; companyName: string | null; contactPerson: string | null; email: string | null; industry: string | null; isArchived: boolean; projects: Array<{ id: string; status: string; project: { id: string; name: string } }>; }

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientItem[]>([]);
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [industry, setIndustry] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const headers = () => {
    const ws = typeof window !== 'undefined' ? window.localStorage.getItem('bf_active_workspace') : null;
    return { 'Content-Type': 'application/json', ...(ws ? { 'x-workspace-id': ws } : {}) };
  };

  const load = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch(`${API_BASE}/clients`, { credentials: 'include', headers: headers() });
      if (!res.ok) throw new Error(await responseError(res, 'Could not load clients.'));
      setClients((await res.json()).data || []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load clients.');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const createClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError(''); setNotice('');
    try {
      const res = await fetch(`${API_BASE}/clients`, { method: 'POST', credentials: 'include', headers: headers(), body: JSON.stringify({ name, companyName, email, industry }) });
      if (!res.ok) throw new Error(await responseError(res, 'Could not create client.'));
      setName(''); setCompanyName(''); setEmail(''); setIndustry('');
      setNotice('Client added to this workspace.');
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create client.');
    } finally { setSaving(false); }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clients</h1>
          <p className="text-sm text-muted-foreground">Manage agency clients, contacts, and linked brand projects.</p>
        </div>
      </div>

      {error && <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm">{notice}</div>}

      <form onSubmit={createClient} className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-5">
        <input aria-label="Client name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Client name *" required className="min-h-11 rounded-lg border bg-background px-3 py-2 text-sm" />
        <input aria-label="Company name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company" className="min-h-11 rounded-lg border bg-background px-3 py-2 text-sm" />
        <input aria-label="Client email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" className="min-h-11 rounded-lg border bg-background px-3 py-2 text-sm" />
        <input aria-label="Client industry" value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Industry" className="min-h-11 rounded-lg border bg-background px-3 py-2 text-sm" />
        <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
          <Plus className="h-4 w-4" /> {saving ? 'Saving…' : 'Add Client'}
        </button>
      </form>

      <DataTable
        loading={loading}
        rows={clients}
        getRowKey={(client) => client.id}
        getSearchText={(client) => [client.name, client.companyName, client.email, client.industry].filter(Boolean).join(' ')}
        searchPlaceholder="Search clients..."
        columns={[
          { key: 'client', header: 'Client', sortValue: (client) => client.name, render: (client) => <span className="flex items-center gap-2 font-medium"><UserCheck className="h-4 w-4 text-primary" />{client.name}</span> },
          { key: 'company', header: 'Company', sortValue: (client) => client.companyName || '', render: (client) => client.companyName || 'Independent' },
          { key: 'email', header: 'Email', sortValue: (client) => client.email || '', render: (client) => client.email || '—' },
          { key: 'industry', header: 'Industry', sortValue: (client) => client.industry || '', render: (client) => client.industry || 'General' },
          { key: 'projects', header: 'Projects', render: (client) => client.projects.length ? client.projects.map((project) => `${project.project.name} (${project.status})`).join(', ') : 'None linked' },
        ]}
      />
    </div>
  );
}
