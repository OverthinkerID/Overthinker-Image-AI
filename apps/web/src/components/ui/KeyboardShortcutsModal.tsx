'use client';

import * as React from 'react';
import { Keyboard, X } from 'lucide-react';
import { useStudioPreferences } from './StudioPreferencesContext';

const SHORTCUTS = [
  { keys: ['⌘ / Ctrl', 'K'], label: 'Buka Command Palette global' },
  { keys: ['?'], label: 'Tampilkan / tutup daftar pintasan keyboard' },
  { keys: ['⌘ / Ctrl', '\\'], label: 'Aktifkan / keluar dari Zen Mode' },
  { keys: ['Esc'], label: 'Tutup modal, dropdown, atau Zen Mode' },
  { keys: ['Tab'], label: 'Navigasi fokus antar tombol & panel' },
  { keys: ['⌘ / Ctrl', 'Scroll'], label: 'Zoom kanvas cepat (di Studio & Editor)' },
];

export function KeyboardShortcutsModal() {
  const { shortcutsOpen, setShortcutsOpen } = useStudioPreferences();

  if (!shortcutsOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="oia-shortcuts-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={() => setShortcutsOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-accent" />
            <h2 id="oia-shortcuts-title" className="text-sm font-semibold text-foreground">
              Pintasan Keyboard OIA
            </h2>
          </div>
          <button
            type="button"
            aria-label="Tutup pintasan keyboard"
            onClick={() => setShortcutsOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {SHORTCUTS.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 rounded-xl bg-surface-elevated/70 px-3 py-2 text-xs"
            >
              <span className="text-foreground">{item.label}</span>
              <div className="flex shrink-0 items-center gap-1">
                {item.keys.map((k) => (
                  <kbd
                    key={k}
                    className="rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
