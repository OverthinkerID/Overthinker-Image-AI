'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, FolderKanban, Images, Settings, Sparkles } from 'lucide-react';
import { AppIcon } from '@/components/ui/AppIcon';

const items = [
  { label: 'Explore', href: '/', icon: Compass },
  { label: 'Create', href: '/creations?tool=studio', icon: Sparkles },
  { label: 'Brand', href: '/creations', icon: FolderKanban },
  { label: 'Creations', href: '/creations', icon: Images },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function MobileBottomNavigation({ activeProjectId }: { activeProjectId: string | null }) {
  const pathname = usePathname();
  const projectStudio = activeProjectId ? `/projects/${activeProjectId}` : '/creations';
  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-3 bottom-2 z-40 mx-auto max-w-md rounded-[28px] border border-border bg-card/95 p-1.5 shadow-xl backdrop-blur-md md:hidden print:hidden"
      style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}>
      <ul className="grid grid-cols-5 gap-1">
        {items.map(({ label, href, icon: Icon }) => {
          const target = label === 'Brand' ? projectStudio : href;
          const active = label === 'Explore' ? pathname === '/' : label === 'Settings' ? pathname === '/settings' : label === 'Creations' ? pathname === '/creations' : label === 'Brand' ? Boolean(activeProjectId && pathname?.startsWith(projectStudio)) : false;
          return <li key={label}><Link href={target} aria-current={active ? 'page' : undefined} className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[10px] font-medium ${active ? 'bg-primary/15 text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
            <AppIcon icon={Icon} size={18} />{label}
          </Link></li>;
        })}
      </ul>
    </nav>
  );
}
