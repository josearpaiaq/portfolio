import { PenLine } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { isEditorEnabled } from '@/lib/blog-editor';

// Shortcut to the dev-only post editor. Renders nothing in production builds.
export default function EditorLink({ slug }: { slug?: string }) {
  if (!isEditorEnabled) return null;

  return (
    <Button asChild variant="outline" size="sm">
      <Link href={slug ? `/blog/editor?slug=${slug}` : '/blog/editor'}>
        <PenLine className="mr-2 h-4 w-4" />
        {slug ? 'Edit post' : 'New post'}
      </Link>
    </Button>
  );
}
