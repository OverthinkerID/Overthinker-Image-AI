'use client';

import * as React from 'react';
import { Contrast, Database, Download, Keyboard, Laptop, Maximize2, Moon, RotateCcw, Sun } from 'lucide-react';
import { ColorSwatchStrip } from '@/components/studio/FlatGraphicComponents';
import { ConfirmDialog, PageHeader, SettingsSection, StatusBadge } from '@/components/studio/StudioPrimitives';
import { useStudioPreferences } from '@/components/ui/StudioPreferencesContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { API_BASE } from '@/lib/api';

interface SettingsDiagnostics {
  edition?: string;
  database?: { connected?: boolean };
  storage?: { writable?: boolean };
}

export default function SettingsPage() {
  const {
    themePreference,
    resolvedTheme,
    setThemePreference,
    highContrast,
    setHighContrast,
    density,
    setDensity,
    toggleZenMode,
    setShortcutsOpen,
  } = useStudioPreferences();
  const [diag, setDiag] = React.useState<SettingsDiagnostics | null>(null);
  const [backupPath, setBackupPath] = React.useState('');
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);
  const [backupBusy, setBackupBusy] = React.useState(false);
  const [restoreBusy, setRestoreBusy] = React.useState(false);
  const [canManageBackups, setCanManageBackups] = React.useState(false);
  const [restoreConfirmOpen, setRestoreConfirmOpen] = React.useState(false);

  React.useEffect(() => {
    fetch(`${API_BASE}/diagnostics/system`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then(setDiag)
      .catch(() => setDiag(null));
    fetch(`${API_BASE}/auth/me`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => setCanManageBackups(Boolean(res?.data?.user?.isPlatformAdmin || res?.data?.isLocalDefaultMode)))
      .catch(() => setCanManageBackups(false));
  }, []);

  const handleBackup = async () => {
    if (backupBusy) return;
    setBackupBusy(true);
    setStatusMsg('Creating SQLite backup...');
    try {
      const res = await fetch(`${API_BASE}/diagnostics/backup`, { method: 'POST', credentials: 'include' });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setBackupPath(body.backupPath || '');
        setStatusMsg(`Backup created: ${body.backupPath}`);
      } else {
        const errorMessage = typeof body.error === 'string' ? body.error : body.error?.message;
        setStatusMsg(`Backup failed: ${errorMessage || res.statusText}`);
      }
    } catch {
      setStatusMsg('Backup failed: unable to reach the API.');
    } finally {
      setBackupBusy(false);
    }
  };

  const handleRestore = async () => {
    if (!backupPath.trim() || restoreBusy) return;
    setRestoreConfirmOpen(false);
    setRestoreBusy(true);
    setStatusMsg('Restoring SQLite database...');
    try {
      const res = await fetch(`${API_BASE}/diagnostics/restore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ backupPath }),
      });
      const body = await res.json().catch(() => ({}));
      const errorMessage = typeof body.error === 'string' ? body.error : body.error?.message;
      setStatusMsg(res.ok ? `Database restored from ${body.restoredFrom}` : `Restore failed: ${errorMessage || res.statusText}`);
    } catch {
      setStatusMsg('Restore failed: unable to reach the API.');
    } finally {
      setRestoreBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Studio Settings"
        description="Manage appearance, OIA Olive & Flat Creativity palette, storage, database backup & restore, and edition configuration."
      />

      {statusMsg && (
        <div role="status" className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs text-foreground">{statusMsg}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <SettingsSection title="Appearance &amp; Palette" description="Dark Studio is default for color accuracy; OIA preserves Olive core with selective creative accents.">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant={themePreference === 'dark' ? 'default' : 'outline'} size="sm" onClick={() => setThemePreference('dark')}>
              <Moon className="h-4 w-4" /> Dark Studio
            </Button>
            <Button type="button" variant={themePreference === 'light' ? 'default' : 'outline'} size="sm" onClick={() => setThemePreference('light')}>
              <Sun className="h-4 w-4" /> Light Studio
            </Button>
            <Button type="button" variant={themePreference === 'system' ? 'default' : 'outline'} size="sm" onClick={() => setThemePreference('system')}>
              <Laptop className="h-4 w-4" /> Sinkron OS
            </Button>
          </div>

          <div className="mt-4 space-y-3 rounded-xl border border-border/70 bg-background/50 p-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-foreground">Kepadatan UI (Density)</div>
                <div className="text-muted-foreground">Pilih ruang lega atau tampilan ringkas untuk layar kerja.</div>
              </div>
              <div className="flex gap-1.5">
                <Button type="button" size="sm" variant={density === 'comfortable' ? 'default' : 'outline'} onClick={() => setDensity('comfortable')}>
                  Comfortable
                </Button>
                <Button type="button" size="sm" variant={density === 'compact' ? 'default' : 'outline'} onClick={() => setDensity('compact')}>
                  Compact
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
              <div>
                <div className="font-semibold text-foreground">Mode High-Contrast</div>
                <div className="text-muted-foreground">Tingkatkan kontras garis batas dan teks untuk aksesibilitas.</div>
              </div>
              <Button type="button" size="sm" variant={highContrast ? 'default' : 'outline'} onClick={() => setHighContrast(!highContrast)}>
                <Contrast className="h-3.5 w-3.5" /> {highContrast ? 'Aktif' : 'Nonaktif'}
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
              <Button type="button" size="sm" variant="outline" onClick={toggleZenMode}>
                <Maximize2 className="h-3.5 w-3.5" /> Masuk Zen Mode
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setShortcutsOpen(true)}>
                <Keyboard className="h-3.5 w-3.5" /> Pintasan Keyboard (?)
              </Button>
            </div>
          </div>

          <ColorSwatchStrip />
        </SettingsSection>

        <SettingsSection title="General &amp; About OIA" description="Product identity, runtime edition, technology stack, and license status.">
          <div className="flex items-start gap-3.5 rounded-xl border border-border/70 bg-background/60 p-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/20">
              <img src={`/brand/oia-primary-mark-${resolvedTheme}.svg`} alt="OIA – Overthinker Image AI" className="h-8 w-8 object-contain" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-foreground">OIA – Overthinker Image AI</span>
                <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">v1.0.0</span>
                <StatusBadge status={diag?.edition || 'LOCAL'} />
              </div>
              <p className="text-xs text-muted-foreground">
                Local-First &amp; Cloud-Ready AI Brand Identity, Design, Strategy, Marketing &amp; Motion Studio.
              </p>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Tech Stack</span>
              <span className="text-right font-medium">Next.js 14 · Express 4 · Prisma + SQLite · Fabric.js · Sharp</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Repository</span>
              <span className="text-right font-medium text-primary">OverthinkerID/Overthinker-Image-AI</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Documentation</span>
              <span className="text-right font-medium">README.md · docs/BRAND-IDENTITY.md</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">License Status</span>
              <span className="text-right text-muted-foreground">Owner review pending (no license selected yet)</span>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection
          title="Database Backup &amp; Restore"
          description={canManageBackups ? 'Create or restore a timestamped SQLite snapshot inside storage/_backups.' : 'Backup and restore are available to platform administrators.'}
        >
          {canManageBackups ? (
            <>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={() => void handleBackup()} disabled={backupBusy || restoreBusy}>
                  <Download className="h-4 w-4" /> {backupBusy ? 'Creating Backup...' : 'Create SQLite Backup'}
                </Button>
              </div>
              <div className="flex gap-2">
                <Input
                  aria-label="Backup file path"
                  placeholder="/path/to/storage/_backups/brandforge-backup-....db"
                  value={backupPath}
                  onChange={(e) => setBackupPath(e.target.value)}
                />
                <Button type="button" size="sm" variant="outline" onClick={() => setRestoreConfirmOpen(true)} disabled={!backupPath.trim() || backupBusy || restoreBusy}>
                  <RotateCcw className="h-4 w-4" /> {restoreBusy ? 'Restoring...' : 'Restore'}
                </Button>
              </div>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">Your account does not have permission to manage database backups.</p>
          )}
        </SettingsSection>

        <SettingsSection title="Storage &amp; Database Status" description="Current runtime availability. Server file paths are not exposed here.">
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2"><Database className="h-3.5 w-3.5 text-primary" /> Database</span>
              <StatusBadge status={diag?.database?.connected ? 'CONNECTED' : diag ? 'ERROR' : 'UNKNOWN'} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Storage writable</span>
              <StatusBadge status={diag?.storage?.writable ? 'AVAILABLE' : diag ? 'UNAVAILABLE' : 'UNKNOWN'} />
            </div>
          </div>
        </SettingsSection>
      </div>
      <ConfirmDialog
        open={restoreConfirmOpen}
        onOpenChange={setRestoreConfirmOpen}
        title="Restore SQLite Backup"
        description="Restore this database backup? Current database contents will be replaced."
        confirmLabel="Restore Database"
        loading={restoreBusy}
        onConfirm={handleRestore}
      />
    </div>
  );
}
