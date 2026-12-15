'use client';

import { SearchX } from 'lucide-react';
import { FlatCreativeIllustration } from '@/components/studio/FlatGraphicComponents';
import { Button } from '@/components/ui/button';

export function EmptyGalleryState({
  query,
  category,
  onReset,
}: {
  query: string;
  category: string;
  onReset: () => void;
}) {
  return (
    <div className="flat-card grid items-center gap-6 border-dashed p-8 sm:grid-cols-12">
      <div className="mx-auto w-full max-w-[220px] sm:col-span-4">
        <FlatCreativeIllustration variant="empty" />
      </div>
      <div className="space-y-3 text-center sm:col-span-8 sm:text-left">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary bg-secondary text-accent">
          <SearchX className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-bold text-foreground">No matching creative examples</h3>
        <p className="max-w-lg text-xs leading-relaxed text-muted-foreground">
          No examples matched {query ? `"${query}"` : 'your filter'} in <span className="font-semibold text-foreground">{category}</span>. Reset filters to explore all 12 curated studio templates.
        </p>
        <Button size="sm" variant="outline" onClick={onReset}>
          Show All Examples
        </Button>
      </div>
    </div>
  );
}
