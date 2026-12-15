'use client';

import { type CreativeExample } from '@/config/exploreExamples';
import { CreativeExampleCard } from './CreativeExampleCard';
import { EmptyGalleryState } from './EmptyGalleryState';

interface CreativeExampleGalleryProps {
  examples: CreativeExample[];
  query: string;
  category: string;
  onSelectExample: (example: CreativeExample) => void;
  onResetFilters: () => void;
}

export function CreativeExampleGallery({
  examples,
  query,
  category,
  onSelectExample,
  onResetFilters,
}: CreativeExampleGalleryProps) {
  if (examples.length === 0) {
    return <EmptyGalleryState query={query} category={category} onReset={onResetFilters} />;
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {examples.map((ex) => (
        <CreativeExampleCard key={ex.id} example={ex} onSelect={onSelectExample} />
      ))}
    </div>
  );
}
