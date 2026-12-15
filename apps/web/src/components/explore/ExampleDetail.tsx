'use client';
import { CustomSelect } from '@/components/ui/CustomSelect';

import * as React from 'react';
import { Cpu, FolderPlus, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type CreativeExample } from '@/config/exploreExamples';
import { type AiProviderConfig, type Project } from '@/lib/api';

interface ExampleDetailProps {
  example: CreativeExample | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: Project[];
  providers: AiProviderConfig[];
  onConfirmLaunch: (opts: {
    example: CreativeExample;
    prompt: string;
    aspectRatio: string;
    style: string;
    provider: string;
    projectId: string | null;
  }) => void;
  onCreateProjectFirst: () => void;
}

export function ExampleDetail({
  example,
  open,
  onOpenChange,
  projects,
  providers,
  onConfirmLaunch,
  onCreateProjectFirst,
}: ExampleDetailProps) {
  const [prompt, setPrompt] = React.useState('');
  const [aspectRatio, setAspectRatio] = React.useState('1:1');
  const [style, setStyle] = React.useState('');
  const [provider, setProvider] = React.useState('heuristic');
  const [projectId, setProjectId] = React.useState<string>('');

  React.useEffect(() => {
    if (!example) return;
    setPrompt(example.prompt);
    setAspectRatio(example.defaultAspectRatio);
    setStyle(example.defaultStyle);
    setProvider(example.recommendedProvider);
    setProjectId(projects[0]?.id || '');
  }, [example, projects]);

  if (!example) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={`Try Example: ${example.title}`}>
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-border bg-background sm:col-span-5">
            <img src={example.previewImage} alt={example.title} className="aspect-[10/7] h-full w-full object-cover" />
          </div>
          <div className="space-y-2 sm:col-span-7">
            <span className="inline-block rounded-full border border-[#A7D487]/40 bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-accent">
              {example.category} · {example.capability}
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">{example.description}</p>
            <div className="text-[11px] text-accent">
              Target Workspace: <strong className="uppercase">{example.targetModule}</strong>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="example-prompt">Customize Prompt</Label>
          <textarea
            id="example-prompt"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full rounded-xl border border-input bg-background p-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#A7D487]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <Label htmlFor="example-aspect">Aspect Ratio</Label>
            <CustomSelect
              id="example-aspect"
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-input bg-background px-2.5 text-xs text-foreground"
            >
              {['1:1', '4:5', '3:4', '4:3', '16:9', '9:16'].map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </CustomSelect>
          </div>
          <div className="space-y-1">
            <Label htmlFor="example-style">Style Preset</Label>
            <Input id="example-style" value={style} onChange={(e) => setStyle(e.target.value)} className="min-h-11 text-xs" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="example-provider">AI Provider</Label>
            <CustomSelect
              id="example-provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-input bg-background px-2.5 text-xs text-foreground"
            >
              <option value="heuristic">Built-in Local Engine</option>
              {providers.map((p) => (
                <option key={p.id} value={p.providerType}>
                  {p.name} ({p.healthStatus})
                </option>
              ))}
            </CustomSelect>
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="example-project">Target Brand Project</Label>
          {projects.length === 0 ? (
            <div className="flex items-center justify-between rounded-xl border border-dashed border-border p-3 text-xs">
              <span className="text-muted-foreground">No project found yet. Create a project to load this template.</span>
              <Button type="button" size="sm" variant="outline" onClick={onCreateProjectFirst}>
                <FolderPlus className="h-3.5 w-3.5" /> New Project
              </Button>
            </div>
          ) : (
            <CustomSelect
              id="example-project"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-xs text-foreground"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.status})
                </option>
              ))}
            </CustomSelect>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Cpu className="h-3.5 w-3.5 text-accent" />
            Generation starts only after your confirmation in the studio.
          </span>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              className="bg-[#394F29] text-foreground hover:bg-[#496635]"
              onClick={() =>
                onConfirmLaunch({
                  example,
                  prompt,
                  aspectRatio,
                  style,
                  provider,
                  projectId: projectId || null,
                })
              }
            >
              <Sparkles className="h-3.5 w-3.5 text-[#E5C663]" /> Open Studio with Template
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
