'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

const SEGMENT_LABELS: Record<string, string> = {
  projects: 'Projects',
  studio: 'Design Studio',
  'image-editor': 'AI Image Editor',
  video: 'Video & Motion',
  mockups: 'Mockup Studio',
  'creative-director': 'AI Creative Director',
  strategy: 'Market & Strategy',
  marketing: 'Marketing Studio',
  automation: 'Automation & Export',
  creations: 'My Creations',
  workspaces: 'Workspaces',
  clients: 'Clients',
  team: 'Team',
  portal: 'Client Portal',
  billing: 'Usage & Billing',
  providers: 'AI Providers',
  monitor: 'System Monitor',
  settings: 'Settings',
  login: 'Account',
  admin: 'Admin',
};

export function Breadcrumbs({
  activeProjectName,
  className,
}: {
  activeProjectName?: string | null;
  className?: string;
}) {
  const pathname = usePathname();
  if (!pathname || pathname === '/') return null;

  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) return null;

  const crumbs = segments.map((seg, idx) => {
    const href = '/' + segments.slice(0, idx + 1).join('/');
    const prev = idx > 0 ? segments[idx - 1] : null;
    let label = SEGMENT_LABELS[seg] || decodeURIComponent(seg);
    if (prev === 'projects' && idx === 1) {
      label = activeProjectName || `Project ${seg.slice(0, 8)}`;
    }
    return { href, label, isLast: idx === segments.length - 1 };
  });

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        'mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground print:hidden',
        className
      )}
    >
      <Link
        href="/"
        className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1 transition-colors hover:bg-muted/70 hover:text-foreground"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Explore</span>
      </Link>
      {crumbs.map((crumb) => (
        <React.Fragment key={crumb.href}>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-50" />
          {crumb.isLast ? (
            <span
              aria-current="page"
              className="max-w-[220px] truncate rounded-lg bg-surface-elevated px-2 py-0.5 font-semibold text-foreground"
            >
              {crumb.label}
            </span>
          ) : (
            <Link
              href={crumb.href}
              className="max-w-[180px] truncate rounded-lg px-1.5 py-1 transition-colors hover:bg-muted/70 hover:text-foreground"
            >
              {crumb.label}
            </Link>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
