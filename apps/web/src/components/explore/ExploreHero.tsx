'use client';
import { CustomSelect } from '@/components/ui/CustomSelect';

import * as React from 'react';
import { FolderPlus, ImagePlus, Sparkles } from 'lucide-react';
import { GeometricBackdrop } from '@/components/studio/FlatGraphicComponents';
import { Button } from '@/components/ui/button';
import { type TargetStudioModule } from '@/config/exploreExamples';

const HERO_SUGGESTIONS = [
  'Minimalist olive botanical skincare bottle on dark stone',
  'Luxury geometric brand identity kit with warm cream accents',
  '15-second kinetic logo reveal for creative studio',
  'High-contrast YouTube thumbnail for tech launch',
];

interface ExploreHeroProps {
  primaryProjectId: string | null;
  edition: string;
  onLaunchPrompt: (opts: { prompt: string; mode: TargetStudioModule; referenceFile?: File | null }) => void;
  onCreateProject: () => void;
}

export function ExploreHero({
  primaryProjectId,
  edition,
  onLaunchPrompt,
  onCreateProject,
}: ExploreHeroProps) {
  const [prompt, setPrompt] = React.useState('');
  const [mode, setMode] = React.useState<TargetStudioModule>('studio');
  const [refFile, setRefFile] = React.useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLaunchPrompt({
      prompt: prompt.trim() || HERO_SUGGESTIONS[0],
      mode,
      referenceFile: refFile,
    });
  };

  return (
    <section className="flat-card relative overflow-hidden bg-secondary p-6 sm:p-10">
      <GeometricBackdrop className="absolute -right-12 -top-10 h-64 w-auto opacity-35" />

      <div className="relative z-10 mx-auto max-w-4xl space-y-6 text-center">
        <div className="inline-flex min-h-8 items-center gap-2 rounded-full border border-[#A7D487]/25 bg-[#394F29]/25 px-3.5 text-xs font-medium text-accent">
          <Sparkles className="h-3.5 w-3.5" />
          OIA Studio <span aria-hidden="true" className="text-muted-foreground">·</span> {edition} edition
        </div>

        <div className="space-y-3">
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">
            A studio for considered creative work.
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Develop brand identities, images, campaigns, and motion in one focused workspace.
          </p>
        </div>

        {/* Prompt Workspace Box */}
        <form
          onSubmit={handleSubmit}
          className="mx-auto max-w-3xl rounded-2xl border border-border/80 bg-card p-3 text-left shadow-sm sm:p-4"
        >
          <textarea
            aria-label="Creative prompt input"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe what you want to create — a product shot, brand identity, poster, or motion concept..."
            className="w-full resize-none rounded-xl border border-border/70 bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-[#A7D487]"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <CustomSelect
                aria-label="Creation mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as TargetStudioModule)}
                className="min-h-11 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-[#A7D487]"
              >
                <option value="studio">AI Image &amp; Design Studio</option>
                <option value="image-editor">AI Image Editor</option>
                <option value="brand">Brand DNA &amp; Concepts</option>
                <option value="mockups">Mockup Studio</option>
                <option value="marketing">Marketing Studio</option>
                <option value="video">Video &amp; Motion Studio</option>
              </CustomSelect>

              <label className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-muted-foreground hover:border-[#A7D487]/50 hover:text-foreground">
                <ImagePlus className="h-3.5 w-3.5 text-accent" />
                <span title={refFile ? refFile.name : 'Reference Image'} className="max-w-[140px] truncate">{refFile ? refFile.name : 'Reference Image'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={(e) => setRefFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex items-center gap-2">
              {!primaryProjectId && (
                <Button type="button" variant="outline" size="sm" onClick={onCreateProject}>
                  <FolderPlus className="h-3.5 w-3.5" /> New Project
                </Button>
              )}
              <Button type="submit" className="bg-[#394F29] px-5 font-semibold text-primary-foreground hover:bg-[#496635]">
                <Sparkles className="h-4 w-4 text-[#E5C663]" />
                {primaryProjectId ? 'Open Studio & Generate' : 'Create Project & Generate'}
              </Button>
            </div>
          </div>
        </form>

        {/* Example Prompt Suggestions */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Try a prompt</span>
          {HERO_SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setPrompt(s)}
              className="min-h-11 rounded-full border border-border/80 bg-card px-3 text-xs text-muted-foreground transition-colors hover:border-[#A7D487]/60 hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
