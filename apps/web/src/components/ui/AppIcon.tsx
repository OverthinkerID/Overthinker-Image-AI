import type { SVGProps } from 'react';
import type { LucideIcon } from 'lucide-react';

export function AppIcon({ icon: Icon, size = 16, className, ...props }: {
  icon: LucideIcon;
  size?: 16 | 18;
  className?: string;
} & Omit<SVGProps<SVGSVGElement>, 'width' | 'height'>) {
  return <Icon aria-hidden="true" size={size} strokeWidth={1.5} className={className} {...props} />;
}
