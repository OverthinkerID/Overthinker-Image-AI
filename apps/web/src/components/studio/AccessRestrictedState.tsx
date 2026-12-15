import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export function AccessRestrictedState({ title = 'Access restricted', message = 'Your current account does not have access to this workspace or project.' }: { title?: string; message?: string }) {
  return <Card className="mx-auto max-w-xl border-border bg-card"><CardContent className="flex flex-col items-center gap-3 p-8 text-center">
    <ShieldAlert aria-hidden="true" className="h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
    <h1 className="text-xl font-semibold">{title}</h1><p className="text-sm text-muted-foreground">{message}</p>
    <Link href="/" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Return to studio</Link>
  </CardContent></Card>;
}
