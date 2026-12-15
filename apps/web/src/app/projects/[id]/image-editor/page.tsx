'use client';
import { CustomSelect } from '@/components/ui/CustomSelect';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  BarChart3,
  Download,
  Eraser,
  History,
  Image as ImageIcon,
  Layers,
  Lock,
  Palette,
  Replace,
  RotateCcw,
  Sliders,
  Sparkles,
  Sticker,
  Upload,
  Wand2,
  Workflow,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FlatCreativeIllustration } from '@/components/studio/FlatGraphicComponents';
import { EmptyState, PageHeader, StatusBadge } from '@/components/studio/StudioPrimitives';
import { BeforeAfterSlider } from '@/components/ui/BeforeAfterSlider';
import { QcBadge } from '@/components/ui/QcBadge';
import { Button } from '@/components/ui/button';
import { API_BASE } from '@/lib/api';

type TabKey = 'editor' | 'gen_fill' | 'bg_studio' | 'obj_replace' | 'enhance' | 'protected' | 'compare' | 'history' | 'workflows';

interface EditingProject {
  id: string;
  title: string;
  originalWidth: number;
  originalHeight: number;
  currentVersion: number;
  versions?: Array<{ id: string; version: number; operationType: string; width: number; height: number; changeNote: string | null; createdAt: string }>;
  protectedRegions?: Array<{ id: string; regionType: string; label: string; boundsJson: string }>;
  masks?: Array<{ id: string; name: string; maskType: string; featherPx: number }>;
}

interface HistogramDpiReport {
  dimensions: { width: number; height: number };
  dpi: number;
  printReady300Dpi: boolean;
  maxPrintSizeAt300DpiMm: { widthMm: number; heightMm: number };
  histogram16Bins: { red: number[]; green: number[]; blue: number[]; luminance: number[] };
}

interface ExportEstimate {
  format: string;
  quality: number;
  bytes: number;
}

export default function ImageEditorPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;
  const [tab, setTab] = useState<TabKey>('editor');
  const [projects, setProjects] = useState<EditingProject[]>([]);
  const [active, setActive] = useState<EditingProject | null>(null);
  const [prompt, setPrompt] = useState('');
  const [bgPreset, setBgPreset] = useState('STUDIO');
  const [aspectPreset, setAspectPreset] = useState('IG_SQUARE');
  const [colorGrade, setColorGrade] = useState('OIA_OLIVE');
  const [zoomPct, setZoomPct] = useState(100);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [workflows, setWorkflows] = useState<Array<{ id: string; name: string; presetType: string }>>([]);
  const [histReport, setHistReport] = useState<HistogramDpiReport | null>(null);
  const [exportEstimates, setExportEstimates] = useState<ExportEstimate[]>([]);
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);

  const base = `${API_BASE}/projects/${encodeURIComponent(projectId)}/image-editor`;
  const headers = (json = true) => {
    const ws = typeof window !== 'undefined' ? window.localStorage.getItem('bf_active_workspace') : null;
    return { ...(json ? { 'Content-Type': 'application/json' } : {}), ...(ws ? { 'x-workspace-id': ws } : {}) };
  };

  const loadInspectorData = async (editingProjectId: string, version: number) => {
    try {
      const [hRes, eRes] = await Promise.all([
        fetch(`${base}/projects/${encodeURIComponent(editingProjectId)}/histogram-dpi?version=${version}`, {
          credentials: 'include',
          headers: headers(),
        }),
        fetch(`${base}/projects/${encodeURIComponent(editingProjectId)}/export-estimates?version=${version}`, {
          credentials: 'include',
          headers: headers(),
        }),
      ]);
      if (hRes.ok) {
        const hJson = await hRes.json();
        setHistReport(hJson.data || null);
      }
      if (eRes.ok) {
        const eJson = await eRes.json();
        setExportEstimates(eJson.data?.estimates || []);
      }
    } catch {
      // non-blocking inspector fetch
    }
  };

  const loadList = async (selectId?: string) => {
    try {
      const [pRes, wRes] = await Promise.all([
        fetch(`${base}/projects`, { credentials: 'include', headers: headers() }),
        fetch(`${base}/workflows`, { credentials: 'include', headers: headers() }),
      ]);
      if (wRes.ok) setWorkflows((await wRes.json()).data || []);
      if (pRes.ok) {
        const list = (await pRes.json()).data || [];
        setProjects(list);
        const targetId = selectId || active?.id || list[0]?.id;
        if (targetId) {
          const dRes = await fetch(`${base}/projects/${encodeURIComponent(targetId)}`, { credentials: 'include', headers: headers() });
          if (dRes.ok) {
            const loaded = (await dRes.json()).data as EditingProject;
            setActive(loaded);
            setPreviewBlobUrl(null);
            void loadInspectorData(loaded.id, loaded.currentVersion);
          }
        }
      } else {
        setStatusMsg(`Failed to load image projects (${pRes.status}).`);
      }
    } catch {
      setStatusMsg('Unable to reach the OIA API.');
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const qPrompt = sp.get('prompt');
      const qTab = sp.get('tab');
      if (qPrompt) {
        setPrompt(qPrompt);
        setTab('gen_fill');
      } else if (qTab === 'enhance') {
        setTab('enhance');
      }
    }
    void loadList();
  }, [projectId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setStatusMsg('Uploading original image...');
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch(`${base}/projects/upload`, { method: 'POST', credentials: 'include', headers: headers(false), body: fd });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json?.data?.id) {
        await loadList(json.data.id);
        setStatusMsg('Image uploaded to non-destructive vault.');
      } else {
        setStatusMsg(`Upload failed: ${json?.error?.message || res.statusText}`);
      }
    } catch {
      setStatusMsg('Upload failed: unable to reach the OIA API.');
    } finally {
      setBusy(false);
    }
  };

  const runEdit = async (endpoint: string, body: Record<string, unknown>, label: string) => {
    if (!active) return;
    setBusy(true);
    setStatusMsg(`Applying ${label}...`);
    try {
      const res = await fetch(`${base}/projects/${active.id}${endpoint}`, {
        method: 'POST',
        credentials: 'include',
        headers: headers(),
        body: JSON.stringify(body),
      });
      if (res.ok) {
        await loadList(active.id);
        setStatusMsg(`${label} saved as new version.`);
      } else {
        const err = await res.json().catch(() => ({}));
        setStatusMsg(`Failed to apply ${label}: ${err?.error?.message || res.statusText}`);
      }
    } catch {
      setStatusMsg(`Failed to apply ${label}: unable to reach the OIA API.`);
    } finally {
      setBusy(false);
    }
  };

  const runBlobPreview = async (endpoint: string, body: Record<string, unknown>, label: string) => {
    if (!active) return;
    setBusy(true);
    setStatusMsg(`Generating ${label} preview...`);
    try {
      const res = await fetch(`${base}/projects/${active.id}${endpoint}`, {
        method: 'POST',
        credentials: 'include',
        headers: headers(),
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        setStatusMsg(`Failed to generate ${label}.`);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setPreviewBlobUrl(url);
      setStatusMsg(`${label} preview ready.`);
    } catch {
      setStatusMsg(`Failed to generate ${label}.`);
    } finally {
      setBusy(false);
    }
  };

  const downloadBatchWatermarkZip = async () => {
    if (!active) return;
    setBusy(true);
    setStatusMsg('Packaging multi-preset watermarked ZIP...');
    try {
      const res = await fetch(`${base}/projects/${active.id}/batch-watermark`, {
        method: 'POST',
        credentials: 'include',
        headers: headers(),
        body: JSON.stringify({ presets: ['IG_SQUARE', 'IG_STORY', 'YT_THUMBNAIL'], watermarkText: 'OIA STUDIO' }),
      });
      if (!res.ok) {
        setStatusMsg('Batch ZIP export failed.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `oia-batch-${active.id.slice(0, 8)}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg('Batch watermarked ZIP downloaded.');
    } catch {
      setStatusMsg('Batch ZIP export failed.');
    } finally {
      setBusy(false);
    }
  };

  const navTabs: Array<{ key: TabKey; label: string; icon: typeof ImageIcon }> = [
    { key: 'editor', label: 'Canvas', icon: ImageIcon },
    { key: 'gen_fill', label: 'Generative Fill', icon: Wand2 },
    { key: 'bg_studio', label: 'Background', icon: Eraser },
    { key: 'obj_replace', label: 'Object Replace', icon: Replace },
    { key: 'enhance', label: 'Enhancement', icon: Sparkles },
    { key: 'protected', label: 'Protected Regions', icon: Lock },
    { key: 'compare', label: 'Before & After', icon: Sliders },
    { key: 'history', label: 'Versions', icon: History },
    { key: 'workflows', label: 'Workflows', icon: Workflow },
  ];

  const latestImgUrl = previewBlobUrl || (active ? `${base}/projects/${active.id}/versions/${active.currentVersion}/file` : '');
  const origImgUrl = active ? `${base}/projects/${active.id}/versions/1/file` : '';

  return (
    <div className="space-y-5">
      <div className="flat-card grid items-center gap-6 bg-secondary p-5 lg:grid-cols-12">
        <div className="lg:col-span-9">
          <PageHeader
            title="AI Image & Design Editing Studio"
            description="Non-destructive versioned editing with protected logo regions, RGB/DPI inspector, and before/after comparison."
            badge={active && <StatusBadge status={`v${active.currentVersion}`} />}
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/projects/${projectId}`}>
                  <Button size="sm" variant="outline">
                    <ArrowLeft className="h-3.5 w-3.5" /> Project
                  </Button>
                </Link>
                <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg bg-[#394F29] px-3 text-xs font-semibold text-foreground hover:bg-[#466133]">
                  <Upload className="h-3.5 w-3.5" /> Upload Image
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handleUpload} className="hidden" />
                </label>
              </div>
            }
          />
        </div>
        <div className="hidden lg:col-span-3 lg:block">
          <FlatCreativeIllustration variant="editor" />
        </div>
      </div>

      {statusMsg && (
        <div role="status" className="rounded-xl border border-[#A7D487]/35 bg-[#394F29]/25 px-4 py-2 text-xs text-foreground">{statusMsg}</div>
      )}

      {/* Flat Studio Toolbar */}
      <div className="flat-card flex flex-wrap items-center justify-between gap-3 p-2.5">
        <div className="flex flex-wrap gap-1">
          {navTabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  tab === t.key ? 'bg-[#394F29] text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <Button size="sm" variant="ghost" onClick={() => setZoomPct((z) => Math.max(50, z - 25))} aria-label="Zoom out">
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="w-12 text-center font-mono tabular-nums text-muted-foreground">{zoomPct}%</span>
          <Button size="sm" variant="ghost" onClick={() => setZoomPct((z) => Math.min(200, z + 25))} aria-label="Zoom in">
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
          {previewBlobUrl && (
            <Button size="sm" variant="outline" onClick={() => setPreviewBlobUrl(null)}>
              Clear Preview
            </Button>
          )}
          {active && (
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => void runEdit('/manual-edit', { operation: 'RESTORE' }, 'Restore Original')}
              title="Restore to v1 original"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Tool Panel */}
        <aside className="flat-card space-y-4 p-4 text-xs lg:col-span-3">
          <div>
            <div className="mb-2 font-bold uppercase tracking-wider text-accent">Editing Projects ({projects.length})</div>
            <div className="space-y-1.5">
              {projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => void loadList(p.id)}
                  className={`w-full rounded-xl border px-3 py-2 text-left transition-colors ${
                    active?.id === p.id ? 'border-[#A7D487]/60 bg-primary/10 font-semibold' : 'border-border/70 hover:bg-muted/60'
                  }`}
                >
                  <div title={p.title} className="truncate text-foreground">{p.title}</div>
                  <div className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    v{p.currentVersion} · {p.originalWidth}×{p.originalHeight}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {active && (
            <div className="space-y-3 border-t border-border/70 pt-3">
              <div className="font-bold uppercase tracking-wider text-[#E5C663]">Crop &amp; Transform</div>
              <div className="grid grid-cols-2 gap-1.5">
                <Button size="sm" variant="outline" disabled={busy} onClick={() => void runEdit('/manual-edit', { operation: 'ROTATE', angle: 90 }, 'Rotate 90°')}>
                  Rotate 90°
                </Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => void runEdit('/manual-edit', { operation: 'FLIP', flip: { horizontal: true } }, 'Flip H')}>
                  Flip H
                </Button>
              </div>

              <div className="pt-1 font-bold uppercase tracking-wider text-[#D9824B]">Enhancement &amp; FX</div>
              <div className="grid grid-cols-2 gap-1.5">
                <Button size="sm" variant="outline" disabled={busy} onClick={() => void runEdit('/enhance', { mode: 'UPSCALE', factor: 2 }, '2x Upscale')}>
                  2x Upscale
                </Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => void runEdit('/enhance', { mode: 'SHARPEN' }, 'Sharpen')}>
                  Sharpen
                </Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => void runBlobPreview('/die-cut-sticker', { borderPx: 20, borderColor: '#FFFFFF' }, 'Die-Cut Sticker')}>
                  <Sticker className="h-3 w-3" /> Sticker
                </Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => void runBlobPreview('/operation-graph', { operations: [{ op: 'gradientOverlay', opacity: 0.55 }, { op: 'filmGrain' }] }, 'WCAG Overlay')}>
                  WCAG Grad
                </Button>
              </div>

              <div className="space-y-1.5 border-t border-border/70 pt-3">
                <div className="flex items-center gap-1 font-bold uppercase tracking-wider text-accent">
                  <Palette className="h-3.5 w-3.5" /> Color Grade &amp; Aspect
                </div>
                <div className="flex gap-1.5">
                  <CustomSelect aria-label="Color grade preset" value={colorGrade} onChange={(e) => setColorGrade(e.target.value)} className="flex-1 rounded-xl border border-input bg-background p-1.5 text-[11px]">
                    {['OIA_OLIVE', 'WARM_EDITORIAL', 'CINEMATIC_DARK', 'HIGH_CONTRAST_MONO', 'CLEAN_STUDIO'].map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </CustomSelect>
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => void runBlobPreview('/color-grade', { grade: colorGrade }, colorGrade)}>
                    Preview
                  </Button>
                </div>
                <div className="flex gap-1.5">
                  <CustomSelect aria-label="Social aspect preset" value={aspectPreset} onChange={(e) => setAspectPreset(e.target.value)} className="flex-1 rounded-xl border border-input bg-background p-1.5 text-[11px]">
                    {['IG_SQUARE', 'IG_PORTRAIT', 'IG_STORY', 'YT_THUMBNAIL', 'LINKEDIN_BANNER'].map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </CustomSelect>
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => void runBlobPreview('/aspect-preset', { preset: aspectPreset }, aspectPreset)}>
                    Crop
                  </Button>
                </div>
                <Button className="w-full" size="sm" variant="outline" disabled={busy} onClick={() => void downloadBatchWatermarkZip()}>
                  <Download className="h-3.5 w-3.5" /> Batch Watermark ZIP
                </Button>
              </div>
            </div>
          )}
        </aside>

        {/* Central Flat-Grid Canvas */}
        <section className="flat-card flat-grid-bg flex min-h-[460px] flex-col items-center justify-center overflow-auto bg-secondary p-6 lg:col-span-6">
          {!active ? (
            <EmptyState
              icon={ImageIcon}
              title="No image loaded"
              description="Upload a PNG, JPEG, WebP, or SVG image to begin non-destructive AI & manual editing."
            />
          ) : tab === 'compare' ? (
            <BeforeAfterSlider
              beforeSrc={origImgUrl}
              afterSrc={latestImgUrl}
              beforeLabel="Original (v1)"
              afterLabel={`Current (v${active.currentVersion})`}
              className="w-full max-w-xl"
            />
          ) : (
            <img
              src={latestImgUrl}
              alt={active.title}
              style={{ transform: `scale(${zoomPct / 100})`, transition: 'transform 150ms ease' }}
              className="max-h-[400px] rounded-xl border border-border object-contain"
            />
          )}
        </section>

        {/* Right Panel: Inspector, Histogram/DPI, Export Sizes & Versions */}
        <aside className="flat-card space-y-4 p-4 text-xs lg:col-span-3">
          {active && (tab === 'gen_fill' || tab === 'obj_replace') && (
            <div className="space-y-2">
              <div className="font-bold text-foreground">{tab === 'gen_fill' ? 'Generative Fill' : 'Object Replacement'}</div>
              <textarea
                aria-label="Generative edit prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                placeholder="Describe the edit..."
                className="w-full rounded-xl border border-input bg-background p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button
                className="w-full"
                size="sm"
                disabled={busy || !prompt.trim()}
                onClick={async () => {
                  await runEdit('/generative-edit', { jobType: tab === 'gen_fill' ? 'GEN_FILL' : 'OBJECT_REPLACE', prompt }, 'AI Edit');
                  setPrompt('');
                }}
              >
                Run AI Edit
              </Button>
            </div>
          )}

          {active && tab === 'bg_studio' && (
            <div className="space-y-2">
              <div className="font-bold text-foreground">Background Studio</div>
              <CustomSelect
                aria-label="Background preset"
                value={bgPreset}
                onChange={(e) => setBgPreset(e.target.value)}
                className="w-full rounded-xl border border-input bg-background p-2 text-xs"
              >
                {['TRANSPARENT', 'SOLID', 'GRADIENT', 'STUDIO', 'LIFESTYLE', 'CORPORATE', 'LUXURY', 'NATURE'].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </CustomSelect>
              <Button
                className="w-full"
                size="sm"
                disabled={busy}
                onClick={() => void runEdit('/background', { mode: bgPreset === 'TRANSPARENT' ? 'BG_REMOVE' : 'BG_REPLACE', preset: bgPreset }, 'Background')}
              >
                Apply Background
              </Button>
            </div>
          )}

          {tab === 'workflows' && (
            <div className="space-y-2">
              <div className="font-bold text-foreground">Workflow Library</div>
              {workflows.map((w) => (
                <div key={w.id} className="rounded-xl border border-border/70 p-2">
                  <strong>{w.name}</strong> ({w.presetType})
                </div>
              ))}
            </div>
          )}

          {/* Pilar 3: Live RGB Histogram & DPI Readiness */}
          {histReport && (
            <div className="space-y-2 rounded-xl border border-border/70 bg-background/50 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-bold text-foreground">
                  <BarChart3 className="h-3.5 w-3.5 text-accent" /> RGB &amp; Print DPI
                </span>
                <QcBadge status={histReport.printReady300Dpi ? 'PASS' : 'WARN'} label={`${histReport.dpi} DPI`} />
              </div>
              <div className="flex h-12 items-end gap-0.5 rounded-lg bg-bg-canvas p-1.5">
                {histReport.histogram16Bins.luminance.map((pct, i) => (
                  <div
                    key={i}
                    style={{ height: `${Math.min(100, Math.max(8, pct * 3))}%` }}
                    className="flex-1 rounded-t bg-[#A7D487]/80"
                    title={`Bin ${i + 1}: ${pct}%`}
                  />
                ))}
              </div>
              <div className="text-[11px] text-muted-foreground">
                Max cetak 300 DPI: {histReport.maxPrintSizeAt300DpiMm.widthMm}×{histReport.maxPrintSizeAt300DpiMm.heightMm} mm
              </div>
            </div>
          )}

          {/* Pilar 3: Export Size Estimates */}
          {exportEstimates.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-border/70 bg-background/50 p-3">
              <div className="font-bold text-foreground">Estimasi Ukuran Ekspor</div>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {exportEstimates.map((est) => (
                  <div key={`${est.format}-${est.quality}`} className="flex items-center justify-between rounded-lg bg-card px-2 py-1">
                    <span className="font-semibold text-foreground">{est.format} {est.quality < 100 ? est.quality : ''}</span>
                    <span className="font-mono text-muted-foreground">{Math.round(est.bytes / 1024)} KB</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2 border-t border-border/70 pt-3">
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#6F97B2]">
              <Layers className="h-3.5 w-3.5" /> Layers &amp; Version History
            </div>
            <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
              {(active?.versions || []).map((v) => (
                <div key={v.id} className="rounded-xl border border-border/70 bg-background/50 p-2.5">
                  <div className="flex items-center justify-between font-medium text-foreground">
                    <span>
                      v{v.version} · {v.operationType}
                    </span>
                    {v.version === active?.currentVersion && <StatusBadge status="ACTIVE" />}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                    {v.width}×{v.height} · {v.changeNote}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
