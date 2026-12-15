'use client';

import * as React from 'react';
import { CheckCircle2, Cpu, RefreshCw, ShieldCheck, Video } from 'lucide-react';
import {
  EmptyState,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from '@/components/studio/StudioPrimitives';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { API_BASE, api, type AiProviderConfig } from '@/lib/api';

interface VideoProviderCap {
  provider: string;
  mode: string;
  status: string;
  supportsTextToVideo: boolean;
  supportsImageToVideo: boolean;
  supportsLogoCompositing: boolean;
  maxDurationSec: number;
  notes: string;
}

export default function ProviderManagerPage() {
  const [providers, setProviders] = React.useState<AiProviderConfig[]>([]);
  const [videoProviders, setVideoProviders] = React.useState<VideoProviderCap[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [testing, setTesting] = React.useState<string | null>(null);
  const [testResult, setTestResult] = React.useState<string | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const loadAll = React.useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [aiList, diagRes] = await Promise.all([
        api.listAiProviders(),
        fetch(`${API_BASE}/diagnostics/system`, { credentials: 'include' })
          .then((r) => (r.ok ? r.json() : null)),
      ]);
      setProviders(aiList);
      setVideoProviders(diagRes?.videoProviders || []);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load AI provider status.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleTest(providerType: string) {
    setTesting(providerType);
    setTestResult(null);
    try {
      const res = await api.testAiProvider(providerType);
      setTestResult(`${res.providerType}: ${res.ok ? 'Healthy' : 'Unreachable'} (${res.latencyMs}ms) — ${res.message}`);
      await loadAll();
    } catch (err) {
      setTestResult(err instanceof Error ? err.message : 'Connection test failed');
    } finally {
      setTesting(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Provider Manager"
        description="Inspect local and cloud AI providers, test connectivity, and verify capability boundaries. API keys are never exposed in plain text."
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
            <ShieldCheck className="h-3 w-3" /> Secrets Masked
          </span>
        }
        actions={
          <Button size="sm" variant="outline" onClick={() => void loadAll()}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        }
      />

      {loadError && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
          {loadError}
        </div>
      )}

      {testResult && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs text-foreground">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <span>{testResult}</span>
        </div>
      )}

      {loading ? (
        <LoadingSkeleton count={4} heightClass="h-40" />
      ) : providers.length === 0 ? (
        <EmptyState
          icon={Cpu}
          title="No AI provider records found"
          description="Check API server health or configure local/cloud providers in apps/api/.env."
        />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {providers.map((p) => (
              <Card key={p.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div>
                    <CardTitle>{p.name}</CardTitle>
                    <CardDescription>
                      Type: <code>{p.providerType}</code> · Mode: {p.mode}
                    </CardDescription>
                  </div>
                  <StatusBadge status={p.healthStatus} />
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/70 bg-background/50 p-3">
                    <div>
                      <span className="text-muted-foreground">Default Model</span>
                      <p title={p.defaultModel || 'Dynamic / Auto'} className="truncate font-mono text-foreground">{p.defaultModel || 'Dynamic / Auto'}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">API Key Configured</span>
                      <p className="font-medium text-foreground">{p.hasApiKey ? 'Yes (Encrypted/Env)' : 'Not Required / Empty'}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span title={p.baseUrl || 'Built-in / Cloud Endpoint'} className="truncate text-muted-foreground">{p.baseUrl || 'Built-in / Cloud Endpoint'}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={testing === p.providerType}
                      onClick={() => void handleTest(p.providerType)}
                    >
                      {testing === p.providerType ? 'Testing...' : 'Test Connection'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {videoProviders.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="h-4 w-4 text-primary" /> Video &amp; Motion Providers
                </CardTitle>
                <CardDescription>Capabilities discovered from local FFmpeg, ComfyUI, and cloud video adapters</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-2">
                {videoProviders.map((vp) => (
                  <div key={vp.provider} className="rounded-xl border border-border/80 bg-background/50 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">
                        {vp.provider} ({vp.mode})
                      </span>
                      <StatusBadge status={vp.status} />
                    </div>
                    <p className="mt-1.5 text-muted-foreground">{vp.notes}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
