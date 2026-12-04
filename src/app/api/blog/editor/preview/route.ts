import { compile } from '@mdx-js/mdx';
import { NextResponse, type NextRequest } from 'next/server';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { isEditorEnabled } from '@/lib/blog-editor';

// Compiles MDX with the same plugins as next.config.mjs (keep both in sync) and
// returns a function body the editor runs client-side to render the preview.
export async function POST(request: NextRequest) {
  if (!isEditorEnabled) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const { source } = (await request.json()) as { source: string };
  try {
    const code = await compile(source, {
      outputFormat: 'function-body',
      remarkPlugins: [remarkGfm],
      rehypePlugins: [
        rehypeSlug,
        [
          rehypePrettyCode,
          { theme: { light: 'github-light', dark: 'github-dark' }, keepBackground: false },
        ],
      ],
    });
    return NextResponse.json({ code: String(code) });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
