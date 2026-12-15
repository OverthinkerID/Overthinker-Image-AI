'use client';

import { EXPLORE_CATEGORIES, type ExploreCategory } from '@/config/exploreExamples';
import { cn } from '@/lib/utils';

interface CategoryFilterProps {
  selected: ExploreCategory;
  onSelect: (category: ExploreCategory) => void;
  counts?: Record<string, number>;
}

export function CategoryFilter({ selected, onSelect, counts }: CategoryFilterProps) {
  return (
    <div
      role="tablist"
      aria-label="Explore creative categories"
      className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin"
    >
      {EXPLORE_CATEGORIES.map((cat) => {
        const active = selected === cat;
        const count = counts?.[cat];
        return (
          <button
            key={cat}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onSelect(cat)}
            className={cn(
              'inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#A7D487]',
              active
                ? 'border-[#A7D487]/60 bg-[#394F29] text-foreground'
                : 'border-border bg-card text-muted-foreground hover:border-[#A7D487]/40 hover:text-foreground'
            )}
          >
            <span>{cat}</span>
            {typeof count === 'number' && (
              <span className={cn('rounded-full px-1.5 py-0.2 text-[10px]', active ? 'bg-secondary text-accent' : 'bg-background text-muted-foreground')}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
