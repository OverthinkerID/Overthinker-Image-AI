'use client';
import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { DesignStudioWorkspace } from '@/components/design-studio/DesignStudioWorkspace';
import { FlatCreativeIllustration } from '@/components/studio/FlatGraphicComponents';

export default function ProjectDesignStudioPage() {
  const params = useParams<{ id: string }>();
  const [prefill, setPrefill] = React.useState<{ prompt?: string; aspect?: string; style?: string; provider?: string } | null>(null);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const prompt = sp.get('prompt') || undefined;
    const aspect = sp.get('aspect') || undefined;
    const style = sp.get('style') || undefined;
    const provider = sp.get('provider') || undefined;
    if (prompt || aspect || style || provider) {
      setPrefill({ prompt, aspect, style, provider });
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="flat-card grid items-center gap-6 bg-secondary p-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-8">
          <Link href={`/projects/${params.id}`} className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Brand Project
          </Link>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#E5C663]">
            <Sparkles className="h-3.5 w-3.5" /> OIA Design &amp; Image Generator
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Design Studio &amp; Asset Generator
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Compose vector layouts, generate 10-logo systems, build WCAG color palettes, and export production-ready brand kits.
          </p>
        </div>
        <div className="lg:col-span-4">
          <FlatCreativeIllustration variant="generator" />
        </div>
      </div>

      {prefill && (
        <div className="flat-card space-y-1.5 border-[#A7D487]/50 bg-secondary p-4 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-bold text-accent">
            <Sparkles className="h-3.5 w-3.5 text-[#E5C663]" />
            <span>Explore Template Loaded</span>
            {prefill.aspect && <span className="rounded-full bg-[#394F29] px-2 py-0.5 text-[10px] text-foreground">{prefill.aspect}</span>}
            {prefill.style && <span className="rounded-full bg-card px-2 py-0.5 text-[10px] text-accent">{prefill.style}</span>}
            {prefill.provider && <span className="rounded-full bg-card px-2 py-0.5 text-[10px] text-muted-foreground">Provider: {prefill.provider}</span>}
          </div>
          {prefill.prompt && <p className="text-muted-foreground">{prefill.prompt}</p>}
        </div>
      )}

      <DesignStudioWorkspace projectId={params.id} />
    </div>
  );
}
