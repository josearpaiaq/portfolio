import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import ThemeToggle from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { mediaLinks, xHandle } from '@/constants';
import AuthorBox from '@/components/blog/AuthorBox';
import EditorLink from '@/components/blog/EditorLink';
import PostHeader from '@/components/blog/PostHeader';
import PostNav from '@/components/blog/PostNav';
import ShareLinks from '@/components/blog/ShareLinks';
import { getPost, getPosts } from '@/lib/blog';

const siteUrl = process.env.URL ?? 'http://localhost:3000';

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { title, description, publishedAt, updatedAt, tags } = await getPost(slug);

  return {
    title: `${title} — Jose Arpaia Quintero`,
    description,
    keywords: tags,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title,
      description,
      type: 'article',
      url: `/blog/${slug}`,
      publishedTime: publishedAt,
      modifiedTime: updatedAt ?? publishedAt,
      authors: ['Jose Arpaia Quintero'],
      tags,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: xHandle,
      site: xHandle,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [{ Content, ...post }, posts] = await Promise.all([getPost(slug), getPosts()]);
  // Newest first: the newer post sits before this one, the older one after.
  const index = posts.findIndex((item) => item.slug === slug);
  const newer = index > 0 ? posts[index - 1] : undefined;
  const older = index >= 0 ? posts[index + 1] : undefined;
  const { title, description, publishedAt, updatedAt, tags, cover, wordCount } = post;
  const postUrl = `${siteUrl}/blog/${slug}`;
  const author = {
    '@type': 'Person',
    name: 'Jose Arpaia Quintero',
    url: siteUrl,
    sameAs: [mediaLinks.github, mediaLinks.linkedin, mediaLinks.x],
  };

  const postJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    datePublished: publishedAt,
    dateModified: updatedAt ?? publishedAt,
    url: postUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
    image: cover ? `${siteUrl}${cover}` : `${postUrl}/opengraph-image`,
    keywords: tags,
    wordCount,
    author,
    publisher: author,
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-b border-border px-6 py-4 md:px-10">
        <Button asChild variant="ghost" size="sm">
          <Link href="/blog">
            <ArrowLeft className="mr-2 h-4 w-4" />
            All posts
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <EditorLink slug={slug} />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-10 md:px-10">
        <article className="flex flex-col gap-8">
          <PostHeader {...post} />

          <div className="prose max-w-none">
            <Content />
          </div>
        </article>

        <footer className="mt-12 flex flex-col gap-10 border-t border-border pt-8">
          <ShareLinks url={postUrl} title={title} via={xHandle.slice(1)} />
          <AuthorBox />
          <PostNav older={older} newer={newer} />
        </footer>
      </main>

      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(postJsonLd) }}
      />
    </div>
  );
}
