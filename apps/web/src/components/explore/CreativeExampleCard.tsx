'use client';

import { ArrowUpRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { type CreativeExample } from '@/config/exploreExamples';

interface CreativeExampleCardProps {
  example: CreativeExample;
  onSelect: (example: CreativeExample) => void;
}

export function CreativeExampleCard({ example, onSelect }: CreativeExampleCardProps) {
  return (
    <article className="flat-card group flex flex-col overflow-hidden bg-card">
      <div className="h-1 w-full" style={{ backgroundColor: example.accentColor }} />
      <div className="relative overflow-hidden border-b border-border/70 bg-background">
        <img
          src={example.previewImage}
          alt={example.title}
          loading="lazy"
          className="aspect-[10/7] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute right-3 top-3 rounded-full border border-border/80 bg-secondary/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent">
          {example.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-accent">
            <Sparkles className="h-3 w-3" />
            <span>{example.capability}</span>
          </div>
          <h3 className="text-base font-bold tracking-tight text-foreground">{example.title}</h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{example.description}</p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => onSelect(example)}
          className="w-full justify-between bg-secondary text-foreground ring-1 ring-border hover:bg-[#394F29] hover:ring-[#A7D487]/50"
        >
          <span>Try This Example</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
        </Button>
      </div>
    </article>
  );
}
