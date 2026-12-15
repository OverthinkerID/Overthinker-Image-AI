'use client';

import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import { EditorialSectionHeader } from '@/components/studio/FlatGraphicComponents';
import { FEATURED_WORKFLOWS, type TargetStudioModule } from '@/config/exploreExamples';

function moduleHref(mod: TargetStudioModule, projectId: string | null): string {
  if (!projectId) return '/creations';
  if (mod === 'brand') return `/projects/${projectId}`;
  return `/projects/${projectId}/${mod}`;
}

export function FeaturedWorkflow({ primaryProjectId }: { primaryProjectId: string | null }) {
  return (
    <section className="space-y-5">
      <EditorialSectionHeader
        eyebrow="End-to-End Pipelines"
        title="Featured Creative Workflows"
        description="Follow structured studio pipelines connecting prompt ideas, Brand DNA, editing, marketing, and motion export."
        accentColor="yellow"
      />

      <div className="grid gap-4 md:grid-cols-2">
        {FEATURED_WORKFLOWS.map((wf) => (
          <div key={wf.id} className="flat-card relative overflow-hidden bg-card p-5">
            <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: wf.accentColor }} />
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-extrabold text-foreground sm:text-base">{wf.title}</h3>
              <Link
                href={moduleHref(wf.targetModule, primaryProjectId)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-secondary px-2.5 py-1 text-[11px] font-semibold text-accent hover:border-[#A7D487]/60"
              >
                Launch <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {wf.steps.map((s, idx) => (
                <div
                  key={s.label}
                  className="flex items-center gap-2 rounded-xl border border-border/70 bg-background px-3 py-2 text-xs"
                >
                  {s.implemented ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-accent" />
                  ) : (
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#E5C663]" />
                  )}
                  <span className="truncate font-medium text-foreground" title={`${idx + 1}. ${s.label}`}>
                    {idx + 1}. {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
