import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/AppShell';
import { ToastProvider } from '@/components/ui/ToastContext';
import { StudioPreferencesProvider } from '@/components/ui/StudioPreferencesContext';
import { KeyboardShortcutsModal } from '@/components/ui/KeyboardShortcutsModal';
import './globals.css';

export const metadata: Metadata = {
  title: 'OIA – Overthinker Image AI — Overthinker Studio',
  description: 'Local-first & Cloud-ready AI Brand Identity, Design, Strategy, Marketing & Motion Studio',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body
        className="min-h-screen bg-background text-foreground"
        style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif" }}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        <StudioPreferencesProvider>
          <ToastProvider>
            <AppShell>{children}</AppShell>
            <KeyboardShortcutsModal />
          </ToastProvider>
        </StudioPreferencesProvider>
      </body>
    </html>
  );
}
