'use client';

import * as React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from './button';

export function TwoStepDeleteModal({
  open,
  targetName,
  entityLabel = 'Proyek',
  description,
  loading = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  targetName: string;
  entityLabel?: string;
  description?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
}) {
  const [typed, setTyped] = React.useState('');

  React.useEffect(() => {
    if (!open) setTyped('');
  }, [open]);

  if (!open) return null;

  const canConfirm = typed.trim() === targetName.trim() && !loading;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="oia-delete-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-destructive/45 bg-card p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-destructive/15 text-destructive">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 id="oia-delete-modal-title" className="text-sm font-semibold text-foreground">
                Hapus Permanen {entityLabel}
              </h2>
              <p className="text-xs text-muted-foreground">Aksi ini tidak dapat dibatalkan.</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup modal konfirmasi"
            onClick={onCancel}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          {description ||
            `Seluruh aset, riwayat versi, dan konfigurasi di dalam ${entityLabel.toLowerCase()} "${targetName}" akan dihapus permanen.`}
        </p>

        <div className="mt-4 space-y-1.5">
          <label htmlFor="oia-confirm-delete-input" className="block text-xs font-medium text-foreground">
            Ketik <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-accent">{targetName}</span> untuk melanjutkan:
          </label>
          <input
            id="oia-confirm-delete-input"
            type="text"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={targetName}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-destructive"
          />
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!canConfirm}
            onClick={() => void onConfirm()}
          >
            {loading ? 'Menghapus...' : `Hapus ${entityLabel}`}
          </Button>
        </div>
      </div>
    </div>
  );
}
