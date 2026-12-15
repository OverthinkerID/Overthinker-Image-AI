'use client';

import * as React from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './button';

interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  primaryLabel?: string;
  onPrimaryAction?: () => void;
  sampleLabel?: string;
  onSampleAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon = Sparkles,
  title,
  description,
  primaryLabel,
  onPrimaryAction,
  sampleLabel,
  onSampleAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'studio-surface flex flex-col items-center justify-center px-6 py-12 text-center',
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-accent">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">{description}</p>
      {(primaryLabel || sampleLabel) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {primaryLabel && onPrimaryAction && (
            <Button type="button" onClick={onPrimaryAction}>
              {primaryLabel}
            </Button>
          )}
          {sampleLabel && onSampleAction && (
            <Button type="button" variant="outline" onClick={onSampleAction}>
              {sampleLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
