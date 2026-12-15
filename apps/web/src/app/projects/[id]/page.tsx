'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Cpu,
  Lock,
  Megaphone,
  Pencil,
  PenTool,
  Sparkles,
  Star,
  Target,
  Trash2,
  Video,
} from 'lucide-react';
import { BrandAnalyzerPanel } from '@/components/brand-dna/BrandAnalyzerPanel';
import { ConceptStudioPanel } from '@/components/concepts/ConceptStudioPanel';
import { EditProjectDialog } from '@/components/projects/EditProjectDialog';
import { LogoUploadZone } from '@/components/projects/LogoUploadZone';
import { FlatCreativeIllustration } from '@/components/studio/FlatGraphicComponents';
import { ConfirmDialog, PageHeader, StatusBadge } from '@/components/studio/StudioPrimitives';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api, getLogoFileUrl, type LogoAsset, type Project } from '@/lib/api';
import { formatBytes } from '@/lib/utils';

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const projectId = params.id;
  const [project, setProject] = React.useState<Project | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const loadProject = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProject(await api.getProject(projectId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load project');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  React.useEffect(() => {
    void loadProject();
  }, [loadProject]);

  if (loading) return <div className="h-64 animate-pulse rounded-2xl border border-border bg-card/60" />;
  if (error || !project) {
    return (
      <div className="space-y-4">
        <Link href="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{error || 'Project not found.'}</div>
      </div>
    );
  }

  const studioLinks = [
    { href: `/projects/${project.id}/studio`, label: 'Design & Image Studio', icon: PenTool, color: '#D9824B' },
    { href: `/projects/${project.id}/image-editor`, label: 'AI Image Editor', icon: Sparkles, color: '#E5C663' },
    { href: `/projects/${project.id}/video`, label: 'Video & Motion', icon: Video, color: '#6F97B2' },
    { href: `/projects/${project.id}/mockups`, label: 'Mockups & Guidelines', icon: BookOpen, color: '#A7D487' },
    { href: `/projects/${project.id}/creative-director`, label: 'Creative Director', icon: Sparkles, color: '#C5DD9E' },
    { href: `/projects/${project.id}/strategy`, label: 'Market & Strategy', icon: Target, color: '#D46A5E' },
    { href: `/projects/${project.id}/marketing`, label: 'Marketing Growth', icon: Megaphone, color: '#E5C663' },
    { href: `/projects/${project.id}/automation`, label: 'Automation & Export', icon: Cpu, color: '#6F97B2' },
  ];

  return (
    <div className="space-y-8">
      <div className="flat-card grid items-center gap-6 bg-secondary p-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <PageHeader
            title={project.name}
            description={`${project.industry || 'General Brand'} · Slug: ${project.slug}`}
            badge={<StatusBadge status={project.status} />}
            actions={
              <>
                <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </>
            }
          />
        </div>
        <div className="hidden lg:col-span-4 lg:block">
          <FlatCreativeIllustration variant="brand" />
        </div>
      </div>

      {/* Studio Modules Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {studioLinks.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.href} href={s.href}>
              <Card className="flat-card relative h-full overflow-hidden hover:border-[#A7D487]/60">
                <div className="h-1 w-full" style={{ backgroundColor: s.color }} />
                <CardContent className="flex items-center gap-3 p-4">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background/70"
                    style={{ color: s.color }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-bold text-foreground">{s.label}</span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="flat-card lg:col-span-2">
          <CardHeader>
            <CardTitle>Upload Original Logo</CardTitle>
            <CardDescription>Hashed (SHA-256) and stored in an immutable path.</CardDescription>
          </CardHeader>
          <CardContent>
            <LogoUploadZone
              projectId={project.id}
              onUploaded={() => {
                void loadProject();
              }}
            />
          </CardContent>
        </Card>
        <Card className="flat-card lg:col-span-3">
          <CardHeader>
            <CardTitle>Original Logo Vault ({project.logos.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {project.logos.length === 0 ? (
              <div className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">No original logos uploaded yet.</div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {project.logos.map((logo: LogoAsset) => (
                  <div key={logo.id} className="flex flex-col justify-between rounded-xl border bg-background/50 p-3">
                    <div className="flex h-36 items-center justify-center overflow-hidden rounded-lg border bg-background p-3">
                      <img src={getLogoFileUrl(logo.id)} alt={logo.originalFilename} loading="lazy" className="max-h-full max-w-full object-contain" />
                    </div>
                    <div className="mt-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p title={logo.originalFilename} className="truncate text-sm font-medium">{logo.originalFilename}</p>
                        {logo.isPrimary && (
                          <Badge variant="success" className="shrink-0 gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Primary
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {logo.mimeType} · {formatBytes(logo.fileSize)}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Lock className="h-3 w-3 shrink-0 text-emerald-400" />
                        <span title={logo.sha256} className="truncate font-mono tabular-nums">SHA-256: {logo.sha256.slice(0, 16)}…</span>
                      </div>
                      {!logo.isPrimary && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="mt-2 w-full"
                          onClick={async () => {
                            await api.setPrimaryLogo(project.id, logo.id);
                            await loadProject();
                          }}
                        >
                          <Star className="h-3.5 w-3.5" /> Set as Primary
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <BrandAnalyzerPanel projectId={project.id} logos={project.logos} />
      <ConceptStudioPanel projectId={project.id} />
      <EditProjectDialog project={project} open={editOpen} onOpenChange={setEditOpen} onUpdated={(u) => setProject(u)} />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Brand Project"
        description={`Are you sure you want to delete "${project.name}"? All local assets and versions will be permanently removed.`}
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={async () => {
          setDeleting(true);
          try {
            await api.deleteProject(project.id);
            router.push('/');
          } finally {
            setDeleting(false);
          }
        }}
      />
    </div>
  );
}
