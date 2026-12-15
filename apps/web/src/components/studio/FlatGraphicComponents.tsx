'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export const OIA_COMPLEMENTARY_PALETTE = [
  { name: 'Olive Primary', hex: '#394F29', role: 'Brand Core' },
  { name: 'Olive Light', hex: '#A7D487', role: 'Active Accent' },
  { name: 'Warm Cream', hex: '#F3E8D2', role: 'Canvas Highlight' },
  { name: 'Muted Orange', hex: '#D9824B', role: 'Creative Spark' },
  { name: 'Soft Yellow', hex: '#E5C663', role: 'Idea Marker' },
  { name: 'Dusty Blue', hex: '#6F97B2', role: 'System & Flow' },
  { name: 'Muted Coral', hex: '#D46A5E', role: 'Focal Contrast' },
] as const;

export function GeometricBackdrop({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 260"
      fill="none"
      aria-hidden="true"
      className={cn('pointer-events-none select-none', className)}
    >
      <circle cx="340" cy="60" r="56" fill="#394F29" fillOpacity="0.35" />
      <path d="M260 220 A90 90 0 0 1 350 130 L350 220 Z" fill="#A7D487" fillOpacity="0.18" />
      <rect x="210" y="32" width="44" height="44" rx="10" fill="#E5C663" fillOpacity="0.22" />
      <circle cx="290" cy="140" r="14" fill="#D9824B" fillOpacity="0.35" />
      <rect x="355" y="165" width="38" height="38" rx="19" fill="#6F97B2" fillOpacity="0.28" />
    </svg>
  );
}

export function FlatCreativeIllustration({
  variant = 'dashboard',
  className,
}: {
  variant?: 'dashboard' | 'generator' | 'editor' | 'brand' | 'video' | 'empty';
  className?: string;
}) {
  if (variant === 'generator') {
    return (
      <svg viewBox="0 0 280 180" fill="none" className={cn('h-auto w-full', className)} aria-hidden="true">
        <rect x="12" y="12" width="256" height="156" rx="18" fill="#141812" stroke="#394F29" strokeWidth="2" />
        <rect x="28" y="28" width="128" height="96" rx="12" fill="#F3E8D2" />
        <circle cx="74" cy="66" r="22" fill="#D9824B" />
        <path d="M38 112 L78 76 L112 104 L132 86 L148 112 Z" fill="#394F29" />
        <circle cx="126" cy="48" r="10" fill="#E5C663" />
        <rect x="172" y="28" width="80" height="22" rx="8" fill="#394F29" />
        <rect x="172" y="60" width="80" height="12" rx="6" fill="#A7D487" fillOpacity="0.4" />
        <rect x="172" y="80" width="60" height="12" rx="6" fill="#6F97B2" fillOpacity="0.6" />
        <rect x="172" y="102" width="72" height="22" rx="8" fill="#D46A5E" />
        <rect x="28" y="136" width="224" height="16" rx="8" fill="#191D17" stroke="#394F29" />
        <rect x="34" y="140" width="94" height="8" rx="4" fill="#A7D487" />
      </svg>
    );
  }

  if (variant === 'editor') {
    return (
      <svg viewBox="0 0 280 180" fill="none" className={cn('h-auto w-full', className)} aria-hidden="true">
        <rect x="12" y="12" width="256" height="156" rx="18" fill="#141812" stroke="#394F29" strokeWidth="2" />
        <rect x="26" y="28" width="40" height="124" rx="10" fill="#191D17" stroke="#394F29" />
        <circle cx="46" cy="48" r="8" fill="#A7D487" />
        <rect x="38" y="68" width="16" height="16" rx="4" fill="#E5C663" />
        <rect x="38" y="94" width="16" height="16" rx="8" fill="#D9824B" />
        <rect x="38" y="120" width="16" height="16" rx="4" fill="#6F97B2" />
        <rect x="80" y="28" width="124" height="124" rx="12" fill="#F3E8D2" />
        <rect x="102" y="50" width="80" height="80" rx="14" fill="#394F29" />
        <circle cx="142" cy="90" r="24" fill="#A7D487" />
        <path d="M142 36 V144" stroke="#D46A5E" strokeWidth="2.5" strokeDasharray="4 4" />
        <rect x="216" y="28" width="38" height="124" rx="10" fill="#191D17" stroke="#394F29" />
        <rect x="224" y="42" width="22" height="10" rx="4" fill="#C5DD9E" />
        <rect x="224" y="60" width="22" height="10" rx="4" fill="#A4AD9C" fillOpacity="0.4" />
        <rect x="224" y="78" width="22" height="10" rx="4" fill="#A4AD9C" fillOpacity="0.4" />
      </svg>
    );
  }

  if (variant === 'brand' || variant === 'video') {
    return (
      <svg viewBox="0 0 280 180" fill="none" className={cn('h-auto w-full', className)} aria-hidden="true">
        <rect x="12" y="12" width="256" height="156" rx="18" fill="#141812" stroke="#394F29" strokeWidth="2" />
        <circle cx="88" cy="88" r="46" fill="#394F29" />
        <circle cx="88" cy="88" r="24" fill="#F3E8D2" />
        <rect x="152" y="34" width="96" height="26" rx="8" fill="#E5C663" />
        <rect x="152" y="70" width="96" height="26" rx="8" fill="#6F97B2" />
        <rect x="152" y="106" width="96" height="26" rx="8" fill="#D9824B" />
        <rect x="152" y="140" width="54" height="10" rx="5" fill="#A7D487" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 200" fill="none" className={cn('h-auto w-full', className)} aria-hidden="true">
      <rect x="16" y="16" width="288" height="168" rx="20" fill="#141812" stroke="#394F29" strokeWidth="2" />
      <rect x="34" y="34" width="124" height="132" rx="14" fill="#F3E8D2" />
      <circle cx="96" cy="86" r="30" fill="#394F29" />
      <circle cx="112" cy="70" r="12" fill="#D9824B" />
      <rect x="52" y="128" width="88" height="14" rx="7" fill="#141812" />
      <rect x="174" y="34" width="112" height="58" rx="12" fill="#394F29" />
      <circle cx="204" cy="63" r="14" fill="#E5C663" />
      <rect x="228" y="54" width="44" height="8" rx="4" fill="#F4F7F1" />
      <rect x="228" y="68" width="32" height="6" rx="3" fill="#A7D487" />
      <rect x="174" y="104" width="52" height="62" rx="12" fill="#6F97B2" />
      <rect x="234" y="104" width="52" height="62" rx="12" fill="#D46A5E" />
      <circle cx="200" cy="135" r="12" fill="#F3E8D2" />
      <rect x="248" y="123" width="24" height="24" rx="6" fill="#F3E8D2" />
    </svg>
  );
}

export function EditorialSectionHeader({
  eyebrow,
  title,
  description,
  actions,
  accentColor = 'olive',
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  accentColor?: 'olive' | 'orange' | 'blue' | 'yellow' | 'coral';
  className?: string;
}) {
  const dotMap = {
    olive: 'bg-[#A7D487]',
    orange: 'bg-[#D9824B]',
    blue: 'bg-[#6F97B2]',
    yellow: 'bg-[#E5C663]',
    coral: 'bg-[#D46A5E]',
  };
  return (
    <div className={cn('flex flex-col justify-between gap-4 border-b border-border/80 pb-5 sm:flex-row sm:items-end', className)}>
      <div className="space-y-1.5">
        {eyebrow && (
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
            <span className={cn('h-2 w-2 rounded-full', dotMap[accentColor])} />
            {eyebrow}
          </div>
        )}
        <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{title}</h2>
        {description && <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function ColorSwatchStrip({ className }: { className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7', className)}>
      {OIA_COMPLEMENTARY_PALETTE.map((swatch) => (
        <div key={swatch.hex} className="rounded-xl border border-border bg-card p-2">
          <div className="h-8 w-full rounded-lg border border-black/15" style={{ backgroundColor: swatch.hex }} />
          <div title={swatch.name} className="mt-1.5 truncate text-[11px] font-semibold text-foreground">{swatch.name}</div>
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span className="font-mono">{swatch.hex}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function FlatWorkflowDiagram({
  steps,
  className,
}: {
  steps: Array<{ step: string; title: string; subtitle: string; color: string }>;
  className?: string;
}) {
  return (
    <div className={cn('grid gap-3 sm:grid-cols-2 lg:grid-cols-4', className)}>
      {steps.map((s) => (
        <div key={s.step} className="flat-card relative overflow-hidden p-4">
          <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: s.color }} />
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[10px] font-bold text-foreground">{s.step}</span>
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
          </div>
          <h3 className="mt-3 text-sm font-bold text-foreground">{s.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{s.subtitle}</p>
        </div>
      ))}
    </div>
  );
}
