'use client';
import { CustomSelect } from '@/components/ui/CustomSelect';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download, ExternalLink, Images, Search, Sparkles, X } from 'lucide-react';
import { EditorialSectionHeader } from '@/components/studio/FlatGraphicComponents';
import {
  EmptyState,
  ImagePreview,
  LoadingSkeleton,
  StatusBadge,
} from '@/components/studio/StudioPrimitives';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { CreateProjectDialog } from '@/components/projects/CreateProjectDialog';
import { api, getLogoFileUrl, type Project } from '@/lib/api';
import { formatBytes } from '@/lib/utils';

export default function MyCreationsPage() {
  const router = useRouter();
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState('');
  const [selectedProject, setSelectedProject] = React.useState('ALL');
  const [createOpen, setCreateOpen] = React.useState(false);
  const [pendingTool, setPendingTool] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    api
      .listProjects()
      .then((list) => {
        if (cancelled) return;
        setProjects(list);
        const requestedTool = new URLSearchParams(window.location.search).get('tool');
        const supportedTools = ['studio', 'image-editor', 'enhance', 'video', 'mockups', 'creative-director', 'strategy', 'marketing', 'automation'];
        if (requestedTool && supportedTools.includes(requestedTool)) {
          const project = list[0];
          if (project) {
            const suffix = requestedTool === 'studio' ? '/studio'
              : requestedTool === 'enhance' ? '/image-editor?tab=enhance'
                : `/${requestedTool === 'video' ? 'video' : requestedTool === 'image-editor' ? 'image-editor' : requestedTool}`;
            router.replace(`/projects/${project.id}${suffix}`);
          } else {
            setPendingTool(requestedTool);
            setCreateOpen(true);
          }
        }
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err instanceof Error ? err.message : 'Unable to load your creations.');
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [router]);

  const items = React.useMemo(() => {
    return projects.flatMap((proj) =>
      proj.logos.map((logo) => ({
        id: logo.id,
        projectId: proj.id,
        projectName: proj.name,
        projectStatus: proj.status,
        filename: logo.originalFilename,
        mimeType: logo.mimeType,
        fileSize: logo.fileSize,
        width: logo.width,
        height: logo.height,
        isPrimary: logo.isPrimary,
        url: getLogoFileUrl(logo.id),
      }))
    );
  }, [projects]);

  const filtered = items.filter((item) => {
    if (selectedProject !== 'ALL' && item.projectId !== selectedProject) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return item.filename.toLowerCase().includes(q) || item.projectName.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <EditorialSectionHeader
        eyebrow="Asset Showcase"
        title="My Creations & Asset Library"
        description="Browse vaulted original logos and jump directly into any project's Design, Image Editing, or Video Studio."
        accentColor="orange"
        actions={
          <Link href="/">
            <Button variant="outline" size="sm">Back to Dashboard</Button>
          </Link>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            aria-label="Search assets by filename or project"
            placeholder="Search assets by filename or project..."
            className="pl-9 pr-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <CustomSelect
          aria-label="Filter by project"
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          className="min-h-11 rounded-xl border border-input bg-card px-3 text-xs text-foreground"
        >
          <option value="ALL">All Projects ({projects.length})</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </CustomSelect>
      </div>

      {loadError ? (
        <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Unable to load your creations: {loadError}
        </div>
      ) : loading ? (
        <LoadingSkeleton count={6} heightClass="h-56" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Images}
          title="No assets found"
          description="Create a project and upload an original logo on the Dashboard to populate your asset library."
          action={
            <Link href="/">
              <Button>
                <Sparkles className="h-4 w-4" /> Go to Projects
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <Card key={item.id} className="flat-card overflow-hidden hover:border-[#A7D487]/60">
              <div className="h-1 w-full bg-[#394F29]" />
              <div className="flat-grid-bg flex h-44 items-center justify-center border-b border-border/70 bg-secondary p-4">
                <ImagePreview src={item.url} alt={item.filename} className="max-h-full max-w-full" />
              </div>
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p title={item.filename} className="truncate text-sm font-bold text-foreground">{item.filename}</p>
                    <p title={item.projectName} className="truncate text-xs text-muted-foreground">{item.projectName}</p>
                  </div>
                  {item.isPrimary && <StatusBadge status="ACTIVE" />}
                </div>
                <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-muted-foreground">
                  <span>{item.width && item.height ? `${item.width}x${item.height}` : item.mimeType}</span>
                  <span>{formatBytes(item.fileSize)}</span>
                </div>
                <div className="flex gap-2 pt-1">
                  <Link href={`/projects/${item.projectId}`} className="flex-1">
                    <Button size="sm" variant="outline" className="w-full">
                      <ExternalLink className="h-3.5 w-3.5" /> Open Studio
                    </Button>
                  </Link>
                  <a href={item.url} download={item.filename}>
                    <Button size="sm" variant="ghost" aria-label="Download asset">
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CreateProjectDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(created) => {
          setProjects((current) => [created, ...current]);
          const tool = pendingTool;
          setPendingTool(null);
          if (tool) {
            const suffix = tool === 'studio' ? '/studio'
              : tool === 'enhance' ? '/image-editor?tab=enhance'
                : `/${tool === 'video' ? 'video' : tool === 'image-editor' ? 'image-editor' : tool}`;
            router.push(`/projects/${created.id}${suffix}`);
          }
        }}
      />
    </div>
  );
}
