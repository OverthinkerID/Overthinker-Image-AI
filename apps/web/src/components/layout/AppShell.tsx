'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Minimize2 } from 'lucide-react';
import { api } from '@/lib/api';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { useStudioPreferences } from '@/components/ui/StudioPreferencesContext';
import { TopNavigation } from './TopNavigation';
import { MobileBottomNavigation } from './MobileBottomNavigation';

export interface QuickProjectRef {
  id: string;
  name: string;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { zenMode, setZenMode } = useStudioPreferences();
  const [activeProjectId, setActiveProjectId] = React.useState<string | null>(null);
  const [activeProjectName, setActiveProjectName] = React.useState<string | null>(null);
  const [projects, setProjects] = React.useState<QuickProjectRef[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    const match = pathname?.match(/^\/projects\/([^/]+)/);
    const workspaceId = typeof window !== 'undefined' ? window.localStorage.getItem('bf_active_workspace') : null;
    const cacheKey = `oia_active_project:${workspaceId || 'default'}`;
    setActiveProjectId(null);
    api
      .listProjects()
      .then((list) => {
        if (cancelled) return;
        setProjects(list.map((p) => ({ id: p.id, name: p.name })));
        const routeProjectId = match?.[1];
        const routeProject = routeProjectId ? list.find((project) => project.id === routeProjectId) : null;
        if (routeProject) {
          setActiveProjectId(routeProject.id);
          setActiveProjectName(routeProject.name);
          window.localStorage.setItem(cacheKey, routeProject.id);
          return;
        }
        const cached = window.localStorage.getItem(cacheKey);
        const fallbackProject = list.find((project) => project.id === cached) || list[0] || null;
        const projectId = fallbackProject?.id || null;
        setActiveProjectId(projectId);
        setActiveProjectName(fallbackProject?.name || null);
        if (projectId) window.localStorage.setItem(cacheKey, projectId);
        if (routeProjectId) router.replace(projectId ? `/projects/${projectId}` : '/');
      })
      .catch(() => {
        if (!cancelled) {
          setActiveProjectId(null);
          setActiveProjectName(null);
        }
      });
    return () => { cancelled = true; };
  }, [pathname, router]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {!zenMode && <TopNavigation activeProjectId={activeProjectId} projects={projects} />}

      {zenMode && (
        <button
          type="button"
          onClick={() => setZenMode(false)}
          className="fixed right-4 top-4 z-50 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/95 px-3.5 py-2 text-xs font-semibold text-foreground shadow-lg backdrop-blur-md transition-colors hover:border-ring print:hidden"
        >
          <Minimize2 className="h-3.5 w-3.5 text-accent" />
          <span>Keluar Zen Mode (Esc)</span>
        </button>
      )}

      <main
        id="main-content"
        className={`oia-page-enter mx-auto w-full px-4 pb-28 pt-6 sm:px-6 md:pb-8 lg:px-8 ${
          zenMode ? 'max-w-[1520px]' : 'max-w-[1360px]'
        }`}
      >
        {!zenMode && <Breadcrumbs activeProjectName={activeProjectName} />}
        {children}
      </main>

      {!zenMode && <MobileBottomNavigation activeProjectId={activeProjectId} />}
    </div>
  );
}
