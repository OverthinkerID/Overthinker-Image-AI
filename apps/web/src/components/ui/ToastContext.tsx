'use client';

import * as React from 'react';
import { RotateCcw, X } from 'lucide-react';

type ToastTone = 'success' | 'error' | 'info';
interface ToastOptions {
  actionLabel?: string;
  onAction?: () => void | Promise<void>;
  durationMs?: number;
}
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
  actionLabel?: string;
  onAction?: () => void | Promise<void>;
}
interface ToastApi {
  toast: (message: string, tone?: ToastTone, options?: ToastOptions) => void;
}
const ToastContext = React.createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const nextId = React.useRef(0);
  const timers = React.useRef(new Map<number, ReturnType<typeof setTimeout>>());
  React.useEffect(() => () => { timers.current.forEach(clearTimeout); timers.current.clear(); }, []);

  const dismiss = React.useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = React.useCallback((message: string, tone: ToastTone = 'info', options?: ToastOptions) => {
    const id = ++nextId.current;
    setItems((current) => [
      ...current,
      { id, message, tone, actionLabel: options?.actionLabel, onAction: options?.onAction },
    ].slice(-4));
    const timeout = options?.durationMs ?? (tone === 'error' ? 7000 : options?.onAction ? 6500 : 4500);
    const timer = setTimeout(() => {
      timers.current.delete(id);
      setItems((current) => current.filter((item) => item.id !== id));
    }, timeout);
    timers.current.set(id, timer);
  }, []);

  const contextValue = React.useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div aria-live="polite" aria-atomic="false" className="fixed right-4 top-20 z-[70] flex w-[min(25rem,calc(100vw-2rem))] flex-col gap-2 print:hidden">
        {items.map((item) => (
          <div
            key={item.id}
            role={item.tone === 'error' ? 'alert' : 'status'}
            className={`flex items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3 text-sm shadow-lg ${
              item.tone === 'error'
                ? 'border-destructive/50 text-destructive'
                : item.tone === 'success'
                  ? 'border-primary/45 text-foreground'
                  : 'border-border text-foreground'
            }`}
          >
            <span className="min-w-0 flex-1">{item.message}</span>
            <div className="flex shrink-0 items-center gap-1">
              {item.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    void item.onAction?.();
                    dismiss(item.id);
                  }}
                  className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-border bg-secondary px-2.5 text-xs font-semibold text-accent transition-colors hover:border-ring hover:text-foreground"
                >
                  <RotateCcw className="h-3 w-3" />
                  {item.actionLabel || 'Undo'}
                </button>
              )}
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(item.id)}
                className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const api = React.useContext(ToastContext);
  if (!api) throw new Error('useToast must be used within ToastProvider');
  return api;
}
