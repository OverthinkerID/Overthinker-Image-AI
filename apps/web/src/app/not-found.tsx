import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center gap-4 text-center">
    <p className="font-mono text-sm text-primary-light">404</p>
    <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
    <p className="text-sm text-muted-foreground">The page may have moved, or the link may be out of date.</p>
    <Link href="/"><Button variant="outline">Return to studio</Button></Link>
  </div>;
}
