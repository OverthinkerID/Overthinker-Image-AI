'use client';
import { CustomSelect } from '@/components/ui/CustomSelect';

import { useEffect, useState } from 'react';
import { UserPlus, Users } from 'lucide-react';
import { API_BASE } from '@/lib/api';
import { DataTable } from '@/components/ui/DataTable';

interface Member { id: string; role: string; user: { id: string; name: string; email: string }; }
interface Invitation { id: string; email: string; role: string; status: string; createdAt: string; }

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('DESIGNER');
  const [msg, setMsg] = useState('');
  const [inviteToken, setInviteToken] = useState('');

  const headers = () => {
    const ws = typeof window !== 'undefined' ? window.localStorage.getItem('bf_active_workspace') : null;
    return { 'Content-Type': 'application/json', ...(ws ? { 'x-workspace-id': ws } : {}) };
  };

  const load = async () => {
    try {
      const [mRes, iRes] = await Promise.all([
        fetch(`${API_BASE}/workspaces/current/members`, { credentials: 'include', headers: headers() }),
        fetch(`${API_BASE}/workspaces/current/invitations`, { credentials: 'include', headers: headers() }),
      ]);
      if (mRes.ok) setMembers((await mRes.json()).data || []);
      else setMsg(`Failed to load members (${mRes.status}).`);
      if (iRes.ok) setInvitations((await iRes.json()).data || []);
    } catch {
      setMsg('Cannot reach the OIA API to load team data.');
    }
  };

  useEffect(() => { void load(); }, []);

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/workspaces/current/invitations`, { method: 'POST', credentials: 'include', headers: headers(), body: JSON.stringify({ email, role }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setMsg(json?.error?.message || `Invite failed (${res.status})`); return; }
      setEmail('');
      setInviteToken(json?.data?.inviteToken || '');
      setMsg(`Invitation created (token: ${json?.data?.inviteToken || 'issued'})`);
      await load();
    } catch {
      setMsg('Invite failed: unable to reach the OIA API.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Team & RBAC Permissions</h1>
        <p className="text-sm text-muted-foreground">Invite members and manage workspace roles (Owner, Admin, Designer, Reviewer, Client).</p>
      </div>
      {msg && <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-primary/40 bg-primary/10 px-4 py-2 text-xs"><span>{msg}</span>{inviteToken && <button type="button" aria-label="Copy invitation token" onClick={() => void navigator.clipboard?.writeText(inviteToken)} className="rounded border border-primary/40 px-2 py-0.5 font-medium hover:bg-primary/15">Copy Token</button>}</div>}

      <form onSubmit={invite} className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-4">
        <input aria-label="Teammate email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="teammate@agency.com" className="sm:col-span-2 rounded-md border bg-background px-3 py-2 text-sm" />
        <CustomSelect aria-label="Workspace role" value={role} onChange={(e) => setRole(e.target.value)} className="rounded-md border bg-background px-3 py-2 text-sm">
          <option value="ADMIN">Admin</option>
          <option value="DESIGNER">Designer</option>
          <option value="REVIEWER">Reviewer</option>
          <option value="CLIENT">Client</option>
        </CustomSelect>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          <UserPlus className="h-4 w-4" /> Send Invite
        </button>
      </form>

      <section className="space-y-3 rounded-xl border bg-card p-5">
        <h2 className="flex items-center gap-2 font-semibold"><Users className="h-4 w-4 text-primary" /> Workspace Members</h2>
        <DataTable rows={members} getRowKey={(member) => member.id} getSearchText={(member) => `${member.user.name} ${member.user.email} ${member.role}`} searchPlaceholder="Search workspace members..." columns={[
          { key: 'name', header: 'Name', sortValue: (member) => member.user.name, render: (member) => member.user.name },
          { key: 'email', header: 'Email', sortValue: (member) => member.user.email, render: (member) => member.user.email },
          { key: 'role', header: 'Role', sortValue: (member) => member.role, render: (member) => <span className="rounded-lg border px-2 py-1 text-xs">{member.role}</span> },
        ]} />
      </section>

      <section className="space-y-3 rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Pending Invitations</h2>
        <DataTable rows={invitations} getRowKey={(invitation) => invitation.id} getSearchText={(invitation) => `${invitation.email} ${invitation.role} ${invitation.status}`} searchPlaceholder="Search invitations..." columns={[
          { key: 'email', header: 'Email', render: (invitation) => invitation.email },
          { key: 'role', header: 'Role', render: (invitation) => invitation.role },
          { key: 'status', header: 'Status', render: (invitation) => invitation.status },
          { key: 'created', header: 'Created', render: (invitation) => <time className="font-mono tabular-nums" dateTime={invitation.createdAt}>{new Date(invitation.createdAt).toLocaleDateString()}</time> },
        ]} />
      </section>
    </div>
  );
}
