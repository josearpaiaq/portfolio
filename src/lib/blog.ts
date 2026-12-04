import fs from 'node:fs/promises';
import path from 'node:path';
import type { MDXContent } from 'mdx/types';
import { countWords, getReadingTime, type PostMetadata } from '@/lib/post-utils';

export { formatPostDate, type PostMetadata } from '@/lib/post-utils';

export interface Post extends PostMetadata {
  slug: string;
  wordCount: number;
  // Minutes, rounded up.
  readingTime: number;
}

const POSTS_DIR = path.join(process.cwd(), 'src/content/blog');

// Counts words in the raw MDX source, skipping the metadata export.
async function getWordCount(slug: string): Promise<number> {
  const source = await fs.readFile(path.join(POSTS_DIR, `${slug}.mdx`), 'utf8');
  return countWords(source.replace(/^export const metadata[\s\S]*?^};$/m, ''));
}

export async function getPostSlugs(): Promise<string[]> {
  const files = await fs.readdir(POSTS_DIR);
  return files.filter((file) => file.endsWith('.mdx')).map((file) => file.replace(/\.mdx$/, ''));
}

export async function getPost(slug: string): Promise<Post & { Content: MDXContent }> {
  const [{ default: Content, metadata }, wordCount] = await Promise.all([
    import(`@/content/blog/${slug}.mdx`) as Promise<{
      default: MDXContent;
      metadata: PostMetadata;
    }>,
    getWordCount(slug),
  ]);
  return { slug, ...metadata, wordCount, readingTime: getReadingTime(wordCount), Content };
}

// Published posts, newest first.
export async function getPosts(): Promise<Post[]> {
  const slugs = await getPostSlugs();
  const posts = await Promise.all(
    slugs.map(async (slug) => {
      const { Content, ...post } = await getPost(slug);
      return post;
    }),
  );
  return posts
    .filter((post) => !post.draft)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
