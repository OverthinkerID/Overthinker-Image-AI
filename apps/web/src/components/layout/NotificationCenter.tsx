'use client';

import * as React from 'react';
import { Bell } from 'lucide-react';
import { API_BASE } from '@/lib/api';
import { AppIcon } from '@/components/ui/AppIcon';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export function NotificationCenter() {
  const [items, setItems] = React.useState<NotificationItem[]>([]);
  const [open, setOpen] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const unread = items.filter((item) => !item.isRead).length;

  const loadNotifications = React.useCallback(async () => {
    setLoading(true);
    try {
      const workspaceId = window.localStorage.getItem('bf_active_workspace');
      const res = await fetch(`${API_BASE}/collaboration/notifications`, {
        credentials: 'include',
        headers: workspaceId ? { 'x-workspace-id': workspaceId } : {},
      });
      if (!res.ok) throw new Error(`Could not load notifications (${res.status}).`);
      const payload = await res.json();
      if (Array.isArray(payload?.data)) setItems(payload.data.slice(0, 6));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load notifications.');
    } finally { setLoading(false); }
  }, []);

  React.useEffect(() => {
    void loadNotifications();
    const interval = window.setInterval(() => { if (document.visibilityState === 'visible') void loadNotifications(); }, 60_000);
    return () => window.clearInterval(interval);
  }, [loadNotifications]);

  const markRead = async (item: NotificationItem) => {
    if (item.isRead) return;
    try {
      const workspaceId = window.localStorage.getItem('bf_active_workspace');
      const res = await fetch(`${API_BASE}/collaboration/notifications/${encodeURIComponent(item.id)}/read`, {
        method: 'POST', credentials: 'include', headers: workspaceId ? { 'x-workspace-id': workspaceId } : {},
      });
      if (!res.ok) throw new Error(`Could not update notification (${res.status}).`);
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, isRead: true } : entry));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update notification.');
    }
  };

  return (
    <div className="relative">
      <button type="button" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} aria-expanded={open}
        onClick={() => { const nextOpen = !open; setOpen(nextOpen); if (nextOpen) void loadNotifications(); }}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background/80 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <AppIcon icon={Bell} size={16} />
        {unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent" />}
      </button>
      {open && <div role="dialog" aria-label="Notifications" className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-xl">
        <div className="mb-2 flex items-center justify-between text-sm font-medium"><span>Notifications</span><span className="text-xs text-muted-foreground">{unread} unread</span></div>
        {error && <div className="mb-2 flex items-center justify-between gap-2" role="alert"><p className="text-xs text-destructive">{error}</p><button type="button" onClick={() => void loadNotifications()} className="min-h-11 rounded-lg px-2 text-xs font-medium text-foreground underline underline-offset-2">Retry</button></div>}
        {loading ? <p role="status" className="py-5 text-center text-xs text-muted-foreground">Refreshing notifications…</p> : items.length === 0 ? <p className="py-5 text-center text-xs text-muted-foreground">No recent notifications</p> :
          <ul className="max-h-72 space-y-2 overflow-y-auto">{items.map((item) => <li key={item.id}>
            <button type="button" onClick={() => void markRead(item)} className="w-full rounded-xl border border-border/70 bg-background/60 p-3 text-left hover:bg-muted/70">
              <span className="flex items-center justify-between gap-2 text-xs font-medium"><span>{item.title}</span>{!item.isRead && <span className="h-2 w-2 rounded-full bg-primary-light" />}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{item.body}</span>
              <time className="mt-2 block text-[11px] text-muted-foreground" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</time>
            </button>
          </li>)}</ul>}
      </div>}
    </div>
  );
}
