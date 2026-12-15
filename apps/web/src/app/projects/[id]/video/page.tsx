'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clapperboard,
  Film,
  Layers,
  Mic,
  Play,
  ShieldCheck,
  Sparkles,
  Video,
} from 'lucide-react';
import { EmptyState, LoadingSkeleton, PageHeader, StatusBadge } from '@/components/studio/StudioPrimitives';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { API_BASE } from '@/lib/api';

type VideoTab = 'overview' | 'generator' | 'templates' | 'logo-anim' | 'storyboard' | 'voice' | 'timeline' | 'render' | 'qc';

interface VideoClip {
  id: string;
  label: string;
  startSec: number;
  durationSec: number;
}

interface VideoTrack {
  id: string;
  trackType: string;
  name: string;
  clips?: VideoClip[];
}

interface VideoTimeline {
  id: string;
  title: string;
  width: number;
  height: number;
  fps: number;
  durationSec: number;
  tracks?: VideoTrack[];
}

interface VideoProjectItem {
  id: string;
  status: string;
  timelines?: VideoTimeline[];
}

interface VideoProviderItem {
  provider: string;
  mode: string;
  status: string;
}

interface VideoTemplateItem {
  key: string;
  name: string;
  aspectRatio: string;
  durationSec: number;
}

interface VideoRenderJob {
  id: string;
  format: string;
  width: number;
  height: number;
  supportsAlpha: boolean;
  status: string;
}

interface VideoQcReport {
  id: string;
  overallScore: number;
  passed: boolean;
}

interface VideoOverviewData {
  videoProjects?: VideoProjectItem[];
  providers?: VideoProviderItem[];
  templates?: VideoTemplateItem[];
  renderJobs?: VideoRenderJob[];
  qcReports?: VideoQcReport[];
}

export default function VideoStudioPage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id || '';

  const [tab, setTab] = useState<VideoTab>('overview');
  const [data, setData] = useState<VideoOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function loadOverview() {
    setLoading(true);
    try {
      const ws = typeof window !== 'undefined' ? window.localStorage.getItem('bf_active_workspace') : null;
      const res = await fetch(`${API_BASE}/projects/${encodeURIComponent(projectId)}/video/overview`, {
        credentials: 'include',
        headers: ws ? { 'x-workspace-id': ws } : {},
      });
      if (res.ok) {
        setData(await res.json());
      } else {
        const err = await res.json().catch(() => ({}));
        setStatusMsg(`Failed to load video overview: ${err?.error?.message || err?.error || res.statusText}`);
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to reach video studio API.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectId) void loadOverview();
  }, [projectId]);

  async function postAction(path: string, body: Record<string, unknown>, label: string) {
    setStatusMsg(`Running ${label}...`);
    const ws = typeof window !== 'undefined' ? window.localStorage.getItem('bf_active_workspace') : null;
    const res = await fetch(`${API_BASE}/projects/${encodeURIComponent(projectId)}/video${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(ws ? { 'x-workspace-id': ws } : {}) },
      credentials: 'include',
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setStatusMsg(`${label} completed.`);
      await loadOverview();
    } else {
      const err = await res.json().catch(() => ({}));
      setStatusMsg(`Error: ${err.error || res.statusText}`);
    }
  }

  const activeVp = data?.videoProjects?.[0];
  const activeTimeline = activeVp?.timelines?.[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Brand Video & Motion Studio"
        description="Storyboard, deterministic logo animation, voice/TTS, 5-track timeline, and FFmpeg/WebM rendering."
        badge={activeVp && <StatusBadge status={activeVp.status} />}
        actions={
          <Link href={`/projects/${projectId}`}>
            <Button size="sm" variant="outline">
              <ArrowLeft className="h-3.5 w-3.5" /> Project
            </Button>
          </Link>
        }
      />

      {statusMsg && (
        <div role="status" className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-xs text-foreground">{statusMsg}</div>
      )}

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-2">
        {[
          { key: 'overview', label: 'Overview', icon: Video },
          { key: 'templates', label: '12 Templates', icon: Layers },
          { key: 'generator', label: 'AI Generator', icon: Sparkles },
          { key: 'logo-anim', label: 'Logo Animation', icon: Clapperboard },
          { key: 'storyboard', label: 'Storyboard', icon: Film },
          { key: 'voice', label: 'Voice & SRT', icon: Mic },
          { key: 'timeline', label: 'Timeline', icon: Play },
          { key: 'render', label: 'Render Queue', icon: Video },
          { key: 'qc', label: 'Video QC', icon: ShieldCheck },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <Button key={t.key} type="button" size="sm" variant={tab === t.key ? 'default' : 'ghost'} onClick={() => setTab(t.key as VideoTab)}>
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </Button>
          );
        })}
      </div>

      {loading && <LoadingSkeleton count={3} heightClass="h-44" />}

      {!loading && tab === 'overview' && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Quick Video Project Setup</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => void postAction('/projects', { title: 'Brand Launch Video', templateKey: 'LOGO_INTRO', aspectRatio: '16:9' }, 'Create Video Project')}
              >
                Create 16:9 Brand Video Project
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => void postAction('/logo-animation', { videoProjectId: activeVp?.id, animationStyle: 'FADE_AND_SCALE' }, 'Logo Animation')}
              >
                Generate Deterministic Logo Animation
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Discovered Video Providers</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-xs">
              {(data?.providers || []).map((prov) => (
                <div key={prov.provider} className="flex items-center justify-between rounded-xl border border-border/70 bg-background/50 px-3 py-2">
                  <span className="font-medium text-foreground">
                    {prov.provider} ({prov.mode})
                  </span>
                  <StatusBadge status={prov.status} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {!loading && tab === 'templates' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.templates || []).map((tpl) => (
            <Card key={tpl.key}>
              <CardContent className="p-4">
                <div className="font-semibold text-foreground">{tpl.name}</div>
                <div className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                  {tpl.aspectRatio} · {tpl.durationSec}s
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="mt-3"
                  variant="outline"
                  onClick={() =>
                    void postAction('/projects', { title: tpl.name, templateKey: tpl.key, aspectRatio: tpl.aspectRatio, durationSec: tpl.durationSec }, `Create ${tpl.name}`)
                  }
                >
                  Use Template
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && tab === 'timeline' && (
        <Card>
          <CardHeader><CardTitle>Multi-Track Video Timeline Editor</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {!activeTimeline ? (
              <EmptyState
                icon={Play}
                title="No timeline active"
                description="Create a Video Project from Overview or Templates to initialize a 5-track timeline."
              />
            ) : (
              <div className="space-y-2">
                <div className="font-mono text-xs tabular-nums text-muted-foreground">
                  {activeTimeline.title} · {activeTimeline.width}×{activeTimeline.height} @ {activeTimeline.fps}fps · {activeTimeline.durationSec}s
                </div>
                {(activeTimeline.tracks || []).map((track) => (
                  <div key={track.id} className="rounded-xl border border-border/80 bg-background/50 p-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>
                        [{track.trackType}] {track.name}
                      </span>
                      <span className="font-mono tabular-nums text-muted-foreground">{track.clips?.length || 0} clips</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(track.clips || []).map((clip) => (
                        <div key={clip.id} className="rounded-lg border border-primary/30 bg-primary/15 px-2.5 py-1 font-mono text-xs tabular-nums text-foreground">
                          {clip.label} ({clip.startSec}s – {clip.startSec + clip.durationSec}s)
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!loading && tab === 'render' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Render &amp; Export Center</CardTitle>
            {activeVp && (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => void postAction(`/projects/${activeVp.id}/render`, { format: 'MP4', aspectRatio: '16:9' }, 'Render MP4')}>
                  Render MP4 (16:9)
                </Button>
                <Button size="sm" variant="outline" onClick={() => void postAction(`/projects/${activeVp.id}/render`, { format: 'WEBM', aspectRatio: '9:16' }, 'Render WebM')}>
                  Render WebM Alpha (9:16)
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {(data?.renderJobs || []).length === 0 ? (
              <p className="text-muted-foreground">No render jobs yet.</p>
            ) : (
              (data?.renderJobs || []).map((rj) => (
                <div key={rj.id} className="flex items-center justify-between rounded-xl border border-border/80 bg-background/50 p-3">
                  <span className="font-mono tabular-nums">
                    {rj.format} ({rj.width}×{rj.height}) — Alpha: {String(rj.supportsAlpha)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {rj.status}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {!loading && (tab === 'generator' || tab === 'logo-anim' || tab === 'storyboard' || tab === 'voice' || tab === 'qc') && (
        <Card>
          <CardHeader><CardTitle className="capitalize">{tab.replace('-', ' ')} Controls</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => void postAction('/jobs', { videoProjectId: activeVp?.id, jobType: 'IMAGE_TO_VIDEO', prompt: 'Brand showcase motion' }, 'Video Job')}>
                Queue AI Video Job
              </Button>
              {activeVp && (
                <>
                  <Button size="sm" variant="outline" onClick={() => void postAction(`/projects/${activeVp.id}/storyboard`, { language: 'id-ID' }, 'Storyboard')}>
                    Generate Indonesian Script &amp; Storyboard
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void postAction('/voice-audio', { profileName: 'Brand Narrator', language: 'id-ID', consentGranted: true, timelineId: activeTimeline?.id }, 'Voice & Subtitles')
                    }
                  >
                    Generate Voiceover &amp; SRT
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => void postAction(`/projects/${activeVp.id}/qc`, {}, 'Video QC')}>
                    Run Video Quality Check
                  </Button>
                </>
              )}
            </div>
            {(data?.qcReports || []).map((q) => (
              <div key={q.id} className="flex items-center justify-between rounded-xl border border-border/80 bg-background/50 p-3">
                <span className="font-mono tabular-nums">QC Score: {q.overallScore}/100</span>
                <StatusBadge status={q.passed ? 'PASSED' : 'FAILED'} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
