// Client-safe blog helpers (no fs), shared by the post pages and the dev editor.

export interface PostMetadata {
  title: string;
  description: string;
  // ISO dates (YYYY-MM-DD)
  publishedAt: string;
  updatedAt?: string;
  tags?: string[];
  // Path under /public, e.g. /blog/<slug>/cover.webp. Shown on the blog index and as the post header.
  cover?: string;
  // Describes the image for screen readers and SEO (not a credit).
  coverAlt?: string;
  // Attribution when the cover isn't yours, e.g. 'Photo by Jane Doe on Unsplash'.
  coverCredit?: string;
  coverCreditUrl?: string;
  // Drafts are excluded from the list, sitemap, feed and static routes.
  draft?: boolean;
}

const WORDS_PER_MINUTE = 200;

// Counts words in an MDX body (without the metadata export).
export function countWords(body: string): number {
  return body.split(/\s+/).filter(Boolean).length;
}

export function getReadingTime(wordCount: number): number {
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}

export function formatPostDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
