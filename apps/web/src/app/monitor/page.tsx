'use client';

import * as React from 'react';
import { Activity, Cpu, Database, HardDrive, RefreshCw, ShieldCheck } from 'lucide-react';
import { LoadingSkeleton, PageHeader, StatCard, StatusBadge } from '@/components/studio/StudioPrimitives';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { API_BASE } from '@/lib/api';
import { DataTable } from '@/components/ui/DataTable';

interface VideoProviderRow {
  provider: string;
  mode: string;
  status: string;
  notes: string;
  supportsTextToVideo: boolean;
  supportsImageToVideo: boolean;
  supportsReferenceToVideo: boolean;
  supportsLogoCompositing: boolean;
  maxDurationSec: number;
}

interface SystemDiagnostics {
  status: string;
  system: { cpus: number; platform: string; arch: string; freeMemoryMb: number; totalMemoryMb: number; nodeVersion: string };
  database: { connected: boolean };
  queues: { activeAiJobs: number; activeVideoJobs: number };
  storage: { writable: boolean };
  mediaTools: { ffmpeg: { available: boolean } };
  videoProviders?: VideoProviderRow[];
}

export default function SystemMonitorPage() {
  const [diag, setDiag] = React.useState<SystemDiagnostics | null>(null);
  const [autoRefresh, setAutoRefresh] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState('');

  const loadDiag = React.useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch(`${API_BASE}/diagnostics/system`, { credentials: 'include' });
      if (!res.ok) throw new Error(`Diagnostics request failed (${res.status}).`);
      setDiag(await res.json());
    } catch (cause) {
      setDiag(null);
      setLoadError(cause instanceof Error ? cause.message : 'Could not load system diagnostics.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadDiag();
  }, [loadDiag]);

  React.useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => void loadDiag(), 10000);
    return () => window.clearInterval(id);
  }, [autoRefresh, loadDiag]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Monitor"
        description="Real-time diagnostics for CPU, RAM, storage, SQLite database, FFmpeg, and active AI/video job queues."
        badge={diag && <StatusBadge status={diag.status} />}
        actions={
          <div className="flex items-center gap-2">
            <Button size="sm" variant={autoRefresh ? 'default' : 'outline'} onClick={() => setAutoRefresh((v) => !v)}>
              {autoRefresh ? 'Auto-Refresh: 10s' : 'Auto-Refresh: Off'}
            </Button>
            <Button size="sm" variant="outline" onClick={() => void loadDiag()}>
              <RefreshCw className="h-3.5 w-3.5" /> Refresh Metrics
            </Button>
          </div>
        }
      />

      {loading ? (
        <LoadingSkeleton count={4} heightClass="h-36" />
      ) : !diag ? (
        <Card>
          <CardContent className="space-y-3 p-6 text-sm">
            <p role="alert" className="text-destructive">{loadError || 'Unable to load system diagnostics.'}</p>
            <Button variant="outline" onClick={() => void loadDiag()}>Try again</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="CPU Cores" value={diag.system.cpus} subtext={`${diag.system.platform} (${diag.system.arch})`} icon={Cpu} accent="primary" />
            <StatCard
              label="Memory Free"
              value={`${diag.system.freeMemoryMb} MB`}
              subtext={`of ${diag.system.totalMemoryMb} MB total`}
              icon={Activity}
              accent="accent"
            />
            <StatCard
              label="Database"
              value={diag.database.connected ? 'Connected' : 'Error'}
              subtext="SQLite via Prisma"
              icon={Database}
              accent="success"
            />
            <StatCard
              label="Active Queues"
              value={diag.queues.activeAiJobs + diag.queues.activeVideoJobs}
              subtext={`${diag.queues.activeAiJobs} AI · ${diag.queues.activeVideoJobs} Video`}
              icon={HardDrive}
              accent="secondary"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Storage &amp; Media Runtime</CardTitle></CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Storage Writable</span>
                  <StatusBadge status={diag.storage.writable ? 'ACTIVE' : 'ERROR'} />
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Storage</span>
                  <code title="Local storage" className="truncate text-foreground">Local storage</code>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">FFmpeg Binary</span>
                  <StatusBadge status={diag.mediaTools.ffmpeg.available ? 'AVAILABLE' : 'UNAVAILABLE'} />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Node.js Runtime</span>
                  <code className="text-foreground">{diag.system.nodeVersion}</code>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-muted-foreground" /> Security Checks
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                <p className="text-muted-foreground">
                  Automated security checks are not run by this monitor. Review the security documentation and deployment configuration for those controls.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle>Video provider capabilities</CardTitle></CardHeader>
            <CardContent>
              <DataTable
                rows={(diag.videoProviders || []) as VideoProviderRow[]}
                getRowKey={(provider) => provider.provider}
                getSearchText={(provider) => `${provider.provider} ${provider.mode} ${provider.status} ${provider.notes}`}
                searchPlaceholder="Search video providers..."
                columns={[
                  { key: 'provider', header: 'Provider', render: (provider) => <span className="font-medium">{provider.provider}</span> },
                  { key: 'mode', header: 'Mode', render: (provider) => provider.mode },
                  { key: 'status', header: 'Status', render: (provider) => <StatusBadge status={provider.status} /> },
                  { key: 'capabilities', header: 'Capabilities', render: (provider) => [provider.supportsTextToVideo && 'Text to video', provider.supportsImageToVideo && 'Image to video', provider.supportsReferenceToVideo && 'Reference input', provider.supportsLogoCompositing && 'Logo compositing'].filter(Boolean).join(' · ') || 'None reported' },
                  { key: 'duration', header: 'Max duration', render: (provider) => <span className="font-mono tabular-nums">{provider.maxDurationSec}s</span> },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
