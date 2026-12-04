import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PostEditor from '@/components/blog/PostEditor';
import ThemeToggle from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { isEditorEnabled } from '@/lib/blog-editor';

export const metadata: Metadata = {
  title: 'Post editor',
  robots: { index: false, follow: false },
};

// Local writing tool: only exists under `npm run dev`; 404 in production builds.
export default function EditorPage() {
  if (!isEditorEnabled) notFound();

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border px-6 py-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/blog">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Blog
          </Link>
        </Button>
        <p className="font-mono text-xs text-muted-foreground">Post editor · dev only</p>
        <ThemeToggle />
      </header>
      <PostEditor />
    </div>
  );
}
