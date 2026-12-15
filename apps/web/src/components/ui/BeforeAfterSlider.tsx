'use client';

import * as React from 'react';
import { Columns2, Rows2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Sebelum',
  afterLabel = 'Sesudah',
  className,
}: {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
}) {
  const [position, setPosition] = React.useState(50);
  const [orientation, setOrientation] = React.useState<'horizontal' | 'vertical'>('horizontal');

  return (
    <div className={cn('studio-surface overflow-hidden p-3 space-y-2.5', className)}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-muted px-2 py-0.5 font-medium text-foreground">{beforeLabel}</span>
          <span className="text-muted-foreground">vs</span>
          <span className="rounded-md bg-primary/25 px-2 py-0.5 font-medium text-accent">{afterLabel}</span>
        </div>
        <button
          type="button"
          onClick={() => setOrientation((o) => (o === 'horizontal' ? 'vertical' : 'horizontal'))}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface-elevated px-2.5 py-1 text-[11px] font-medium text-foreground hover:border-ring"
        >
          {orientation === 'horizontal' ? <Columns2 className="h-3.5 w-3.5" /> : <Rows2 className="h-3.5 w-3.5" />}
          <span>{orientation === 'horizontal' ? 'Vertikal' : 'Horizontal'}</span>
        </button>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-bg-canvas select-none">
        <img src={afterSrc} alt={afterLabel} className="absolute inset-0 h-full w-full object-contain" />
        <div
          className="absolute inset-0 overflow-hidden"
          style={
            orientation === 'horizontal'
              ? { clipPath: `inset(0 ${100 - position}% 0 0)` }
              : { clipPath: `inset(0 0 ${100 - position}% 0)` }
          }
        >
          <img src={beforeSrc} alt={beforeLabel} className="h-full w-full object-contain" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bg-accent-lime shadow"
          style={
            orientation === 'horizontal'
              ? { left: `${position}%`, top: 0, bottom: 0, width: '2px' }
              : { top: `${position}%`, left: 0, right: 0, height: '2px' }
          }
        />
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        aria-label="Penggeser perbandingan sebelum dan sesudah"
        onChange={(e) => setPosition(Number(e.target.value))}
        className="w-full accent-[#A7D487]"
      />
    </div>
  );
}
