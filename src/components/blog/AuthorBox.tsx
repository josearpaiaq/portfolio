import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { mediaLinks } from '@/constants';

const links = [
  { label: 'GitHub', href: mediaLinks.github },
  { label: 'LinkedIn', href: mediaLinks.linkedin },
  { label: 'X', href: mediaLinks.x },
];

export default function AuthorBox() {
  return (
    <section
      aria-label="About the author"
      className="flex flex-col gap-3 rounded-lg border border-border p-6"
    >
      <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Written by</p>
      <p className="text-lg font-semibold">Jose Arpaia Quintero</p>
      <p className="leading-relaxed text-muted-foreground">
        Full stack developer in Panamá building web and mobile apps with React, Next.js and
        TypeScript.
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-4 text-sm">
        <Button asChild size="sm">
          <Link href="/#contact">Let&apos;s talk</Link>
        </Button>
        {links.map(({ label, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            {label}
          </a>
        ))}
      </div>
    </section>
  );
}
