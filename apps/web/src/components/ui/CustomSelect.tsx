'use client';

import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CustomSelectOption { value: string; label: string; }

export const CustomSelect = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement> & { options?: CustomSelectOption[] }>(
  ({ options, children, className, ...props }, ref) => (
    <div className="relative">
      <select ref={ref} className={cn('min-h-11 w-full appearance-none rounded-lg border border-input bg-card px-3 pr-9 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', className)} {...props}>
        {options ? options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>) : children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  ),
);
CustomSelect.displayName = 'CustomSelect';
