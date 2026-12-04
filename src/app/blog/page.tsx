import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import EditorLink from '@/components/blog/EditorLink';
import Footer from '@/components/Footer';
import SectionHeading from '@/components/SectionHeading';
import ThemeToggle from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { xHandle } from '@/constants';
import { formatPostDate, getPosts } from '@/lib/blog';

const description =
  'Notes on web development, React, Next.js, TypeScript and Node.js by Jose Arpaia Quintero.';

export const metadata: Metadata = {
  title: 'Blog — Jose Arpaia Quintero',
  description,
  openGraph: {
    title: 'Blog — Jose Arpaia Quintero',
    description,
    url: '/blog',
    siteName: 'Jose Arpaia Quintero',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blog — Jose Arpaia Quintero',
    description,
    creator: xHandle,
    site: xHandle,
  },
  alternates: {
    canonical: '/blog',
    types: { 'application/rss+xml': '/feed.xml' },
  },
};

export default async function BlogPage() {
  const [featured, ...rest] = await getPosts();

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border px-6 py-4 md:px-10">
        <Button asChild variant="ghost" size="sm">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to home
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <EditorLink />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10 md:px-10">
        <SectionHeading kicker="Writing" title="Blog" />

        {featured && (
          <article className="group flex flex-col gap-4">
            <Link
              href={`/blog/${featured.slug}`}
              tabIndex={-1}
              aria-hidden="true"
              className="relative aspect-[1200/630] overflow-hidden rounded-lg border border-border bg-muted"
            >
              {/* Falls back to the generated OG image when the post has no cover. */}
              <Image
                src={featured.cover ?? `/blog/${featured.slug}/opengraph-image`}
                alt=""
                fill
                priority
                sizes="(min-width: 768px) 704px, 100vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </Link>
            <div className="flex flex-col gap-2">
              <PostMeta publishedAt={featured.publishedAt} readingTime={featured.readingTime} />
              <h2 className="text-balance text-2xl font-bold tracking-tight md:text-3xl">
                <Link
                  href={`/blog/${featured.slug}`}
                  className="transition-colors hover:text-highlight"
                >
                  {featured.title}
                </Link>
              </h2>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {featured.description}
              </p>
            </div>
          </article>
        )}

        {rest.length > 0 && (
          <ul className="flex flex-col divide-y divide-border border-t border-border">
            {rest.map(({ slug, title, description, publishedAt, readingTime }) => (
              <li key={slug} className="py-6">
                <article className="flex flex-col gap-2">
                  <PostMeta publishedAt={publishedAt} readingTime={readingTime} />
                  <h2 className="text-xl font-semibold">
                    <Link href={`/blog/${slug}`} className="transition-colors hover:text-highlight">
                      {title}
                    </Link>
                  </h2>
                  <p className="leading-relaxed text-muted-foreground">{description}</p>
                </article>
              </li>
            ))}
          </ul>
        )}
      </main>

      <Footer />
    </div>
  );
}

function PostMeta({ publishedAt, readingTime }: { publishedAt: string; readingTime: number }) {
  return (
    <p className="flex gap-x-2 font-mono text-xs text-muted-foreground">
      <time dateTime={publishedAt}>{formatPostDate(publishedAt)}</time>
      <span aria-hidden="true">·</span>
      <span>{readingTime} min read</span>
    </p>
  );
}
