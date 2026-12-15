'use client';

import * as React from 'react';
import { Cloud, ShieldAlert } from 'lucide-react';
import { Button } from './button';

export function CloudConsentBanner({
  providerName,
  dataSummary,
  onApprove,
  onCancel,
}: {
  providerName: string;
  dataSummary: string;
  onApprove: () => void;
  onCancel?: () => void;
}) {
  return (
    <div
      role="region"
      aria-label="Persetujuan Cloud AI"
      className="rounded-2xl border border-amber-400/45 bg-amber-500/10 p-4 text-xs text-foreground"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-amber-200">
              <Cloud className="h-3.5 w-3.5" />
              <span>Persetujuan Eksekusi Cloud AI ({providerName})</span>
            </div>
            <p className="max-w-2xl leading-relaxed text-muted-foreground">
              Tindakan ini akan mengirim <strong className="text-foreground">{dataSummary}</strong> ke layanan Cloud eksternal ({providerName}) dan mungkin memengaruhi kuota/biaya API Anda.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onCancel && (
            <Button type="button" variant="outline" size="sm" onClick={onCancel}>
              Tetap Lokal
            </Button>
          )}
          <Button type="button" size="sm" onClick={onApprove}>
            Setujui &amp; Kirim
          </Button>
        </div>
      </div>
    </div>
  );
}
