'use client';

import Link from 'next/link';
import { ArrowUpRight, FolderPlus, Layers, PenTool } from 'lucide-react';
import { EditorialSectionHeader } from '@/components/studio/FlatGraphicComponents';
import { EmptyState, ImagePreview, LoadingSkeleton, StatusBadge } from '@/components/studio/StudioPrimitives';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getLogoFileUrl, type Project } from '@/lib/api';

interface RecentCreationsProps {
  projects: Project[];
  loading: boolean;
  onCreateProject: () => void;
}

export function RecentCreations({ projects, loading, onCreateProject }: RecentCreationsProps) {
  const recentAssets = projects
    .flatMap((proj) =>
      proj.logos.map((logo) => ({
        id: logo.id,
        projectId: proj.id,
        projectName: proj.name,
        projectStatus: proj.status,
        filename: logo.originalFilename,
        url: getLogoFileUrl(logo.id),
      }))
    )
    .slice(0, 4);

  return (
    <section id="recent-creations" className="space-y-5">
      <EditorialSectionHeader
        eyebrow="Workspace Library"
        title="Your Recent Creations"
        description="Real brand projects, vaulted logos, and active studio assets loaded directly from your database."
        accentColor="blue"
        actions={
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={onCreateProject}>
              <FolderPlus className="h-3.5 w-3.5" /> New Project
            </Button>
            <Link href="/creations">
              <Button size="sm" variant="ghost">
                View All <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        }
      />

      {loading ? (
        <LoadingSkeleton count={4} heightClass="h-52" />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No creations or brand projects yet"
          description="Start your first brand project or pick any creative example above to generate and edit assets in your local studio."
          action={
            <Button onClick={onCreateProject}>
              <FolderPlus className="h-4 w-4" /> Create Your First Project
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {recentAssets.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recentAssets.map((item) => (
                <Card key={item.id} className="flat-card overflow-hidden bg-card">
                  <div className="flat-grid-bg flex h-36 items-center justify-center border-b border-border/70 bg-secondary p-4">
                    <ImagePreview src={item.url} alt={item.filename} className="max-h-full max-w-full" />
                  </div>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p title={item.filename} className="truncate text-sm font-bold text-foreground">{item.filename}</p>
                        <p title={item.projectName} className="truncate text-xs text-muted-foreground">{item.projectName}</p>
                      </div>
                      <StatusBadge status={item.projectStatus} />
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/projects/${item.projectId}`} className="flex-1">
                        <Button size="sm" variant="outline" className="w-full text-xs">
                          Open Project
                        </Button>
                      </Link>
                      <Link href={`/projects/${item.projectId}/image-editor`}>
                        <Button size="sm" variant="ghost" title="Continue editing" aria-label="Continue editing">
                          <PenTool className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 6).map((p) => (
              <div key={p.id} className="flat-card flex items-center justify-between gap-3 bg-card p-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span title={p.name} className="truncate text-sm font-bold text-foreground">{p.name}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <p title={`${p.industry || 'General Brand'} · ${p.logos.length} logo${p.logos.length === 1 ? '' : 's'}`} className="truncate text-xs text-muted-foreground">
                    {p.industry || 'General Brand'} · {p.logos.length} logo{p.logos.length === 1 ? '' : 's'}
                  </p>
                </div>
                <Link href={`/projects/${p.id}`}>
                  <Button size="sm" variant="outline">
                    Open <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
