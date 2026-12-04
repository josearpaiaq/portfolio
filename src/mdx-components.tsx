import type { MDXComponents } from 'mdx/types';
import Image from 'next/image';

// Markdown images: ![alt](/blog/<slug>/diagram.png "Optional caption or credit").
// Spans instead of <figure>, because Markdown wraps images in a <p>.
function PostImage({ src, alt, title }: React.ComponentProps<'img'>) {
  return (
    <span className="my-8 flex flex-col gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element -- size is unknown in Markdown */}
      <img
        src={src}
        alt={alt ?? ''}
        loading="lazy"
        className="my-0 rounded-lg border border-border"
      />
      {title && <span className="text-center text-xs text-muted-foreground">{title}</span>}
    </span>
  );
}

// Available in every post without importing them.
const components: MDXComponents = { Image, img: PostImage };

export function useMDXComponents(): MDXComponents {
  return components;
}
