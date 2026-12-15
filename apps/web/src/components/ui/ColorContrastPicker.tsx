'use client';

import * as React from 'react';
import { Check, Copy, Pipette } from 'lucide-react';
import { useStudioPreferences } from './StudioPreferencesContext';
import { useToast } from './ToastContext';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0, 0, 0];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexToRgb(hexA));
  const l2 = relativeLuminance(hexToRgb(hexB));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function ColorContrastPicker({
  value,
  onChange,
  compareAgainst = '#10120F',
  label = 'Warna Brand',
}: {
  value: string;
  onChange: (hex: string) => void;
  compareAgainst?: string;
  label?: string;
}) {
  const { recentColors, addRecentColor } = useStudioPreferences();
  const { toast } = useToast();
  const [copied, setCopied] = React.useState<'hex' | 'rgb' | null>(null);
  const [eyedropperSupported, setEyedropperSupported] = React.useState(false);

  React.useEffect(() => {
    setEyedropperSupported(typeof window !== 'undefined' && 'EyeDropper' in window);
  }, []);

  const normalized = /^#[0-9a-fA-F]{6}$/.test(value) ? value.toUpperCase() : '#394F29';
  const [r, g, b] = hexToRgb(normalized);
  const ratio = getContrastRatio(normalized, compareAgainst);
  const wcagGrade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Fail';

  const handleCopy = async (format: 'hex' | 'rgb') => {
    const text = format === 'hex' ? normalized : `rgb(${r}, ${g}, ${b})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(format);
      toast(`Disalin: ${text}`, 'success');
      setTimeout(() => setCopied(null), 1500);
    } catch {
      toast('Gagal menyalin ke clipboard', 'error');
    }
  };

  const handleEyedropper = async () => {
    const EyeDropperCtor = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
    if (!EyeDropperCtor) return;
    try {
      const result = await new EyeDropperCtor().open();
      const picked = result.sRGBHex.toUpperCase();
      onChange(picked);
      addRecentColor(picked);
    } catch {
      // user cancelled eyedropper
    }
  };

  return (
    <div className="studio-surface space-y-3 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">{label}</span>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            ratio >= 4.5
              ? 'bg-emerald-500/15 text-emerald-300'
              : ratio >= 3
                ? 'bg-amber-500/15 text-amber-300'
                : 'bg-red-500/15 text-red-300'
          }`}
        >
          WCAG {ratio}:1 · {wcagGrade}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={label}
          value={normalized}
          onChange={(e) => {
            const next = e.target.value.toUpperCase();
            onChange(next);
            addRecentColor(next);
          }}
          className="h-9 w-11 cursor-pointer rounded-lg border border-border bg-transparent p-0.5"
        />
        <input
          type="text"
          value={normalized}
          onChange={(e) => {
            const next = e.target.value.toUpperCase();
            onChange(next);
            if (/^#[0-9A-F]{6}$/.test(next)) addRecentColor(next);
          }}
          className="h-9 w-24 rounded-lg border border-input bg-background px-2 font-mono text-xs text-foreground"
        />
        {eyedropperSupported && (
          <button
            type="button"
            title="Ambil warna dari layar (Eyedropper)"
            onClick={handleEyedropper}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-elevated text-foreground hover:border-ring"
          >
            <Pipette className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => void handleCopy('hex')}
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-surface-elevated px-2 text-[11px] font-medium text-foreground hover:border-ring"
        >
          {copied === 'hex' ? <Check className="h-3 w-3 text-accent" /> : <Copy className="h-3 w-3" />}
          HEX
        </button>
        <button
          type="button"
          onClick={() => void handleCopy('rgb')}
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-surface-elevated px-2 text-[11px] font-medium text-foreground hover:border-ring"
        >
          {copied === 'rgb' ? <Check className="h-3 w-3 text-accent" /> : <Copy className="h-3 w-3" />}
          RGB
        </button>
      </div>

      <div className="space-y-1.5">
        <div className="text-[11px] text-muted-foreground">Riwayat 12 Warna Terakhir</div>
        <div className="flex flex-wrap gap-1.5">
          {recentColors.map((c) => (
            <button
              key={c}
              type="button"
              title={c}
              aria-label={`Pilih warna ${c}`}
              onClick={() => onChange(c)}
              style={{ backgroundColor: c }}
              className={`h-6 w-6 rounded-md border transition-transform hover:scale-110 ${
                c === normalized ? 'border-ring ring-2 ring-ring' : 'border-border'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
