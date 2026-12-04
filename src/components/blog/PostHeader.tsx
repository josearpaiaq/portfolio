import Image from 'next/image';
import { formatPostDate, type PostMetadata } from '@/lib/post-utils';

// Shared by the post page and the dev editor preview so both render identically.
export default function PostHeader({
  title,
  description,
  publishedAt,
  updatedAt,
  tags,
  cover,
  coverAlt,
  coverCredit,
  coverCreditUrl,
  readingTime,
}: PostMetadata & { readingTime: number }) {
  return (
    <header className="flex flex-col gap-3">
      <p className="flex flex-wrap gap-x-2 font-mono text-xs text-muted-foreground">
        <time dateTime={publishedAt}>{formatPostDate(publishedAt)}</time>
        <span aria-hidden="true">·</span>
        <span>{readingTime} min read</span>
        {updatedAt && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              Updated <time dateTime={updatedAt}>{formatPostDate(updatedAt)}</time>
            </span>
          </>
        )}
      </p>
      <h1 className="text-balance text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
      <p className="text-lg leading-relaxed text-muted-foreground">{description}</p>
      {tags && tags.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Tags">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-md border border-border px-2 py-0.5 font-mono text-xs text-muted-foreground"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
      {cover && (
        <figure className="mt-4 flex flex-col gap-2">
          <div className="relative aspect-[1200/630] overflow-hidden rounded-lg border border-border bg-muted">
            <Image
              src={cover}
              alt={coverAlt ?? ''}
              fill
              priority
              // The editor previews local files as blob: URLs, which the optimizer can't fetch.
              unoptimized={cover.startsWith('blob:')}
              sizes="(min-width: 768px) 704px, 100vw"
              className="object-cover"
            />
          </div>
          {coverCredit && (
            <figcaption className="text-xs text-muted-foreground">
              {coverCreditUrl ? (
                <a
                  href={coverCreditUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2 hover:text-foreground"
                >
                  {coverCredit}
                </a>
              ) : (
                coverCredit
              )}
            </figcaption>
          )}
        </figure>
      )}
    </header>
  );
}
