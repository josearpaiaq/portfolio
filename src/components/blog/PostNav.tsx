import Link from 'next/link';

type NavPost = { slug: string; title: string };

// Previous (older) and next (newer) posts, so readers don't leave after one article.
export default function PostNav({ older, newer }: { older?: NavPost; newer?: NavPost }) {
  if (!older && !newer) return null;

  return (
    <nav aria-label="More posts" className="grid gap-4 sm:grid-cols-2">
      {older && <NavLink post={older} label="← Previous post" />}
      {newer && (
        <NavLink post={newer} label="Next post →" className="sm:col-start-2 sm:text-right" />
      )}
    </nav>
  );
}

function NavLink({ post, label, className }: { post: NavPost; label: string; className?: string }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`flex flex-col gap-1 rounded-lg border border-border p-4 transition-colors hover:border-highlight/50 ${className ?? ''}`}
    >
      <span className="font-mono text-xs text-muted-foreground">{label}</span>
      <span className="font-medium">{post.title}</span>
    </Link>
  );
}
