'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  Contrast,
  Cpu,
  CreditCard,
  FolderKanban,
  Images,
  Keyboard,
  Layers,
  Loader2,
  Maximize2,
  Megaphone,
  Menu,
  Moon,
  PenTool,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Target,
  User,
  UserCheck,
  Users,
  Video,
  Wand2,
  WifiOff,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStudioPreferences } from '@/components/ui/StudioPreferencesContext';
import { NotificationCenter } from './NotificationCenter';
import type { QuickProjectRef } from './AppShell';

interface NavSubItem {
  label: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  key: string;
  label: string;
  items: NavSubItem[];
}

export function TopNavigation({
  activeProjectId,
  projects = [],
}: {
  activeProjectId: string | null;
  projects?: QuickProjectRef[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    resolvedTheme,
    toggleTheme,
    saveStatus,
    toggleZenMode,
    setShortcutsOpen,
    highContrast,
    setHighContrast,
    density,
    setDensity,
  } = useStudioPreferences();

  const [scrolled, setScrolled] = React.useState(false);
  const [openGroup, setOpenGroup] = React.useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const navRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpenGroup(null);
        setSearchOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenGroup(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  React.useEffect(() => {
    setOpenGroup(null);
    setMobileOpen(false);
  }, [pathname]);

  const projectRoute = (subpath: string, fallbackTool: string) =>
    activeProjectId ? `/projects/${activeProjectId}${subpath}` : `/creations?tool=${fallbackTool}`;

  const groups: NavGroup[] = [
    {
      key: 'create',
      label: 'Create',
      items: [
        { label: 'Image Generator', description: 'Design Studio, Fabric.js & Asset Generator', href: projectRoute('/studio', 'studio'), icon: Sparkles },
        { label: 'AI Image Editor', description: 'Non-destructive editing & protected masks', href: projectRoute('/image-editor', 'image-editor'), icon: PenTool },
        { label: 'Image Enhancement', description: '2x Upscale, sharpen & background studio', href: projectRoute('/image-editor?tab=enhance', 'enhance'), icon: Wand2 },
        { label: 'Video & Motion Studio', description: 'Storyboard, logo animation & MP4/WebM', href: projectRoute('/video', 'video'), icon: Video },
      ],
    },
    {
      key: 'brand',
      label: 'Brand',
      items: [
        { label: 'Brand DNA & Projects', description: 'Immutable logo vault & Brand DNA analyzer', href: activeProjectId ? `/projects/${activeProjectId}` : '/creations', icon: FolderKanban },
        { label: 'Mockup Studio', description: 'Smart mockups & brand guidelines', href: projectRoute('/mockups', 'mockups'), icon: BookOpen },
        { label: 'AI Creative Director', description: 'Design critic, consistency & creative briefs', href: projectRoute('/creative-director', 'creative-director'), icon: Sparkles },
        { label: 'Market & Strategy', description: 'Competitors, personas & 22-section reports', href: projectRoute('/strategy', 'strategy'), icon: Target },
        { label: 'Marketing Studio', description: 'Social campaigns, ads & landing pages', href: projectRoute('/marketing', 'marketing'), icon: Megaphone },
        { label: 'Automation & Export', description: 'Batch pipelines & 14-folder BrandPackage ZIP', href: projectRoute('/automation', 'automation'), icon: Layers },
      ],
    },
    {
      key: 'workspace',
      label: 'Workspace',
      items: [
        { label: 'My Creations', description: 'Vaulted original logos & studio assets', href: '/creations', icon: Images },
        { label: 'Workspaces', description: 'Multi-workspace management & switching', href: '/workspaces', icon: Building2 },
        { label: 'Clients', description: 'Client CRM & brand assignments', href: '/clients', icon: UserCheck },
        { label: 'Team', description: 'Role-based access & collaborators', href: '/team', icon: Users },
        { label: 'Client Portal', description: 'External review & approval portal', href: '/portal', icon: Shield },
        { label: 'Usage & Billing', description: 'Quotas, plans & workspace usage', href: '/billing', icon: CreditCard },
      ],
    },
    {
      key: 'system',
      label: 'System',
      items: [
        { label: 'AI Provider Manager', description: 'Ollama, ComfyUI, OpenAI & Gemini configs', href: '/providers', icon: Cpu },
        { label: 'System Monitor', description: 'Host diagnostics, queues & FFmpeg status', href: '/monitor', icon: Activity },
        { label: 'Settings', description: 'Theme, SQLite backup/restore & About OIA', href: '/settings', icon: Settings },
        { label: 'Studio Account', description: 'Local mode & SaaS authentication', href: '/login', icon: User },
      ],
    },
  ];

  const allQuickLinks = [
    { label: 'Explore Gallery', description: 'Homepage & curated creative examples', href: '/', icon: Sparkles },
    ...groups.flatMap((g) => g.items),
  ];

  const q = searchQuery.trim().toLowerCase();
  const filteredLinks = q
    ? allQuickLinks.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      )
    : allQuickLinks;

  const filteredProjects = q
    ? projects.filter((p) => p.name.toLowerCase().includes(q))
    : projects.slice(0, 5);

  const quickActions = [
    {
      id: 'toggle-theme',
      label: resolvedTheme === 'dark' ? 'Ganti ke Tema Light Olive' : 'Ganti ke Tema Dark Obsidian',
      description: 'Ubah skema warna antarmuka',
      icon: resolvedTheme === 'dark' ? Sun : Moon,
      run: () => toggleTheme(),
    },
    {
      id: 'toggle-zen',
      label: 'Aktifkan Zen Mode',
      description: 'Sembunyikan navigasi atas untuk fokus penuh (⌘\\)',
      icon: Maximize2,
      run: () => toggleZenMode(),
    },
    {
      id: 'toggle-hc',
      label: highContrast ? 'Matikan High-Contrast Mode' : 'Aktifkan High-Contrast Mode',
      description: 'Tingkatkan kontras batas dan teks untuk aksesibilitas',
      icon: Contrast,
      run: () => setHighContrast(!highContrast),
    },
    {
      id: 'toggle-density',
      label: density === 'compact' ? 'Ubah Kepadatan UI ke Comfortable' : 'Ubah Kepadatan UI ke Compact',
      description: 'Atur jarak kartu dan ukuran teks',
      icon: Layers,
      run: () => setDensity(density === 'compact' ? 'comfortable' : 'compact'),
    },
    {
      id: 'open-shortcuts',
      label: 'Lihat Pintasan Keyboard',
      description: 'Tampilkan daftar pintasan cepat (?)',
      icon: Keyboard,
      run: () => setShortcutsOpen(true),
    },
  ].filter((a) => !q || a.label.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));

  return (
    <>
      <div ref={navRef} className={cn('sticky top-0 z-40 print:hidden', scrolled ? 'px-4 pt-3' : 'px-0 pt-0')}>
        <header
          className={cn(
            'mx-auto flex h-14 items-center justify-between gap-4 transition-colors duration-150',
            scrolled
              ? 'max-w-5xl rounded-2xl border border-border/90 bg-card/95 px-4 shadow-lg backdrop-blur-md'
              : 'max-w-[1360px] border-b border-border/60 bg-background/95 px-4 backdrop-blur-md sm:px-6 lg:px-8'
          )}
        >
          {/* Left: Clean Original Logo + Save Status Pill */}
          <div className="flex shrink-0 items-center gap-3">
            <Link href="/" className="group flex items-center gap-2.5">
              <img
                src={`/brand/oia-primary-mark-${resolvedTheme}.svg`}
                alt="OIA – Overthinker Image AI"
                className="h-9 w-9 object-contain transition-transform duration-200 group-hover:scale-105"
              />
              <span className="text-base font-semibold tracking-tight text-foreground">OIA</span>
            </Link>

            <span
              title="Status penyimpanan & koneksi"
              className={cn(
                'hidden items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium lg:inline-flex',
                saveStatus === 'offline'
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : saveStatus === 'saving'
                    ? 'border-border bg-muted text-muted-foreground'
                    : 'border-border/70 bg-surface-elevated/70 text-muted-foreground'
              )}
            >
              {saveStatus === 'offline' ? (
                <>
                  <WifiOff className="h-3 w-3" />
                  <span>Offline</span>
                </>
              ) : saveStatus === 'saving' ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>Saving</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3 w-3 text-accent" />
                  <span>Saved</span>
                </>
              )}
            </span>
          </div>

          {/* Center: Unified Gradio-style Links + Dropdowns */}
          <nav aria-label="Main Navigation" className="hidden items-center gap-1 md:flex">
            <Link
              href="/"
              className={cn(
                'rounded-xl px-3 py-1.5 text-sm font-medium transition-colors',
                pathname === '/' ? 'bg-primary/15 text-foreground font-semibold' : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
              )}
            >
              Explore
            </Link>

            {groups.map((group) => {
              const isOpen = openGroup === group.key;
              const hasActiveChild = group.items.some((i) => pathname === i.href.split('?')[0]);
              return (
                <div key={group.key} className="relative">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenGroup(isOpen ? null : group.key)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm font-medium transition-colors',
                      isOpen || hasActiveChild
                        ? 'bg-primary/15 text-foreground font-semibold'
                        : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                    )}
                  >
                    <span>{group.label}</span>
                    <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-150', isOpen && 'rotate-180')} />
                  </button>

                  {isOpen && (
                    <div className="absolute left-1/2 top-full z-50 mt-2.5 w-72 -translate-x-1/2 rounded-2xl border border-border bg-card p-2 shadow-xl">
                      <div className="space-y-0.5">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const active = pathname === item.href.split('?')[0];
                          return (
                            <Link
                              key={item.label}
                              href={item.href}
                              onClick={() => setOpenGroup(null)}
                              className={cn(
                                'flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors',
                                active ? 'bg-[#394F29]/25 text-foreground' : 'hover:bg-muted/70'
                              )}
                            >
                              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-accent">
                                <Icon className="h-3.5 w-3.5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-foreground">{item.label}</div>
                                <div title={item.description} className="truncate text-[11px] text-muted-foreground">{item.description}</div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right: Command Palette ⌘K + Shortcuts + Zen Mode + Notifications + Theme */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-background/80 px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-[#A7D487]/60 hover:text-foreground"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              aria-label="Pintasan keyboard"
              title="Pintasan keyboard (?)"
              onClick={() => setShortcutsOpen(true)}
              className="hidden h-10 w-10 items-center justify-center rounded-xl border border-border bg-background/80 text-muted-foreground transition-colors hover:border-[#A7D487]/60 hover:text-foreground lg:inline-flex"
            >
              <Keyboard className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-label="Aktifkan Zen Mode"
              title="Zen Mode (⌘\\)"
              onClick={toggleZenMode}
              className="hidden h-10 w-10 items-center justify-center rounded-xl border border-border bg-background/80 text-muted-foreground transition-colors hover:border-[#A7D487]/60 hover:text-foreground lg:inline-flex"
            >
              <Maximize2 className="h-4 w-4" />
            </button>

            <NotificationCenter />

            <button
              type="button"
              aria-label="Toggle color theme"
              onClick={toggleTheme}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background/80 text-muted-foreground transition-colors hover:border-[#A7D487]/60 hover:text-foreground"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              aria-label="Toggle mobile menu"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background/80 text-foreground md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Menu */}
        {mobileOpen && (
          <div className="mx-auto mt-2 max-w-5xl rounded-2xl border border-border bg-card p-4 shadow-xl md:hidden">
            <div className="space-y-4">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl bg-muted/60 px-3 py-2 text-sm font-semibold text-foreground"
              >
                Explore
              </Link>
              {groups.map((g) => (
                <div key={g.key} className="space-y-1.5">
                  <div className="px-2 text-xs font-medium text-accent">{g.label}</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {g.items.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-xl border border-border/70 bg-background/60 px-3 py-2 text-xs font-medium text-foreground"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Global Command Palette ⌘K */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-20 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Cari modul studio, proyek, atau aksi cepat"
                placeholder="Lompat ke modul, proyek, atau jalankan aksi cepat..."
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="text-xs text-muted-foreground hover:text-foreground">
                ESC
              </button>
            </div>
            <div className="max-h-96 space-y-3 overflow-y-auto p-2">
              {filteredProjects.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Proyek
                  </div>
                  {filteredProjects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        router.push(`/projects/${proj.id}`);
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-muted/70"
                    >
                      <FolderKanban className="h-4 w-4 shrink-0 text-accent" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-foreground">{proj.name}</div>
                        <div className="text-[11px] text-muted-foreground">Buka Brand DNA &amp; Workspace Proyek</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {quickActions.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Aksi Cepat UI
                  </div>
                  {quickActions.map((act) => {
                    const Icon = act.icon;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery('');
                          act.run();
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-muted/70"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-accent" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-foreground">{act.label}</div>
                          <div className="truncate text-[11px] text-muted-foreground">{act.description}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <div>
                <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Modul Studio
                </div>
                {filteredLinks.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">Tidak ada modul yang cocok.</p>
                ) : (
                  filteredLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={`${item.label}-${item.href}`}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery('');
                          router.push(item.href);
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-muted/70"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-accent" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-foreground">{item.label}</div>
                          <div title={item.description} className="truncate text-[11px] text-muted-foreground">{item.description}</div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
