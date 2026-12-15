'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { CategoryFilter } from '@/components/explore/CategoryFilter';
import { CreativeExampleGallery } from '@/components/explore/CreativeExampleGallery';
import { ExampleDetail } from '@/components/explore/ExampleDetail';
import { ExploreHero } from '@/components/explore/ExploreHero';
import { FeaturedWorkflow } from '@/components/explore/FeaturedWorkflow';
import { RecentCreations } from '@/components/explore/RecentCreations';
import { CreateProjectDialog } from '@/components/projects/CreateProjectDialog';
import { EditorialSectionHeader } from '@/components/studio/FlatGraphicComponents';
import { Input } from '@/components/ui/input';
import {
  CREATIVE_EXAMPLES,
  EXPLORE_CATEGORIES,
  type CreativeExample,
  type ExploreCategory,
  type TargetStudioModule,
} from '@/config/exploreExamples';
import { API_BASE, api, type AiProviderConfig, type Project } from '@/lib/api';

function buildModuleUrl(
  projectId: string,
  mod: TargetStudioModule,
  params: { prompt?: string; provider?: string; aspectRatio?: string; style?: string; example?: string }
) {
  const path = mod === 'brand' ? `/projects/${projectId}` : `/projects/${projectId}/${mod}`;
  const qs = new URLSearchParams();
  if (params.prompt) qs.set('prompt', params.prompt);
  if (params.provider) qs.set('provider', params.provider);
  if (params.aspectRatio) qs.set('aspect', params.aspectRatio);
  if (params.style) qs.set('style', params.style);
  if (params.example) qs.set('example', params.example);
  const query = qs.toString();
  return query ? `${path}?${query}` : path;
}

export default function ExploreHomePage() {
  const router = useRouter();
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [providers, setProviders] = React.useState<AiProviderConfig[]>([]);
  const [edition, setEdition] = React.useState('LOCAL');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = React.useState<ExploreCategory>('All');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedExample, setSelectedExample] = React.useState<CreativeExample | null>(null);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [pendingRoute, setPendingRoute] = React.useState<{
    mod: TargetStudioModule;
    prompt: string;
    provider?: string;
    aspectRatio?: string;
    style?: string;
    example?: string;
    referenceFile?: File | null;
  } | null>(null);

  React.useEffect(() => {
    setLoading(true);
    Promise.all([
      api.listProjects(),
      api.listAiProviders().catch(() => [] as AiProviderConfig[]),
      fetch(`${API_BASE}/diagnostics/system`, { credentials: 'include' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([projList, provList, diagRes]) => {
        setProjects(projList);
        setProviders(provList);
        if (diagRes?.edition) setEdition(diagRes.edition);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load workspace'))
      .finally(() => setLoading(false));
  }, []);

  const primaryProjectId = projects[0]?.id || null;

  const categoryCounts = React.useMemo(() => {
    const map: Record<string, number> = { All: CREATIVE_EXAMPLES.length };
    for (const cat of EXPLORE_CATEGORIES) {
      if (cat === 'All') continue;
      map[cat] = CREATIVE_EXAMPLES.filter((e) => e.category === cat).length;
    }
    return map;
  }, []);

  const filteredExamples = React.useMemo(() => {
    return CREATIVE_EXAMPLES.filter((ex) => {
      if (selectedCategory !== 'All' && ex.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ex.title.toLowerCase().includes(q) ||
          ex.description.toLowerCase().includes(q) ||
          ex.category.toLowerCase().includes(q) ||
          ex.capability.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  async function launchIntoStudio(opts: {
    projectId: string | null;
    mod: TargetStudioModule;
    prompt: string;
    provider?: string;
    aspectRatio?: string;
    style?: string;
    example?: string;
    referenceFile?: File | null;
  }) {
    if (!opts.projectId) {
      setPendingRoute(opts);
      setCreateOpen(true);
      return;
    }
    if (opts.referenceFile) {
      try {
        await api.uploadLogo(opts.projectId, opts.referenceFile, false);
      } catch {
        // Non-blocking fallback
      }
    }
    router.push(buildModuleUrl(opts.projectId, opts.mod, opts));
  }

  return (
    <div className="space-y-14">
      {/* Gradio-style Clean Centered Hero */}
      <ExploreHero
        primaryProjectId={primaryProjectId}
        edition={edition}
        onCreateProject={() => setCreateOpen(true)}
        onLaunchPrompt={({ prompt, mode, referenceFile }) =>
          void launchIntoStudio({
            projectId: primaryProjectId,
            mod: mode,
            prompt,
            referenceFile,
          })
        }
      />

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-xs text-destructive">
          {error}
        </div>
      )}

      {/* Explore Categories + Visual Example Gallery */}
      <section id="explore-gallery" className="space-y-5">
        <EditorialSectionHeader
          eyebrow="Explore Capabilities"
          title="Everything you need to create"
          description="Select any curated template below to customize its prompt, choose your AI provider, and launch directly into the studio."
          accentColor="olive"
          actions={
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                aria-label="Filter creative examples"
                placeholder="Filter examples..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pl-9 text-xs"
              />
            </div>
          }
        />

        <CategoryFilter
          selected={selectedCategory}
          onSelect={setSelectedCategory}
          counts={categoryCounts}
        />

        <CreativeExampleGallery
          examples={filteredExamples}
          query={searchQuery}
          category={selectedCategory}
          onSelectExample={(ex) => setSelectedExample(ex)}
          onResetFilters={() => {
            setSelectedCategory('All');
            setSearchQuery('');
          }}
        />
      </section>

      {/* Featured Creative Workflows */}
      <FeaturedWorkflow primaryProjectId={primaryProjectId} />

      {/* User's Own Recent Creations */}
      <RecentCreations
        projects={projects}
        loading={loading}
        onCreateProject={() => setCreateOpen(true)}
      />

      {/* Try This Example Modal */}
      <ExampleDetail
        example={selectedExample}
        open={Boolean(selectedExample)}
        onOpenChange={(o) => {
          if (!o) setSelectedExample(null);
        }}
        projects={projects}
        providers={providers}
        onCreateProjectFirst={() => {
          setSelectedExample(null);
          setCreateOpen(true);
        }}
        onConfirmLaunch={({ example, prompt, aspectRatio, style, provider, projectId }) => {
          setSelectedExample(null);
          void launchIntoStudio({
            projectId,
            mod: example.targetModule,
            prompt,
            provider,
            aspectRatio,
            style,
            example: example.id,
          });
        }}
      />

      <CreateProjectDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(created) => {
          setProjects((prev) => [created, ...prev]);
          if (pendingRoute) {
            const next = pendingRoute;
            setPendingRoute(null);
            void launchIntoStudio({ ...next, projectId: created.id });
          }
        }}
      />
    </div>
  );
}
