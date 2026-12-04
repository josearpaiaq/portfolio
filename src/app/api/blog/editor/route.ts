import fs from 'node:fs/promises';
import { NextResponse, type NextRequest } from 'next/server';
import {
  isEditorEnabled,
  isValidSlug,
  listPostSlugs,
  postPath,
  readPostSource,
  serializePost,
  writeImage,
  writePost,
} from '@/lib/blog-editor';
import type { PostMetadata } from '@/lib/post-utils';

const notFound = () => NextResponse.json({ error: 'Not found' }, { status: 404 });

// GET              → { slugs }
// GET ?slug=<slug> → { metadata, body }
export async function GET(request: NextRequest) {
  if (!isEditorEnabled) return notFound();

  const slug = request.nextUrl.searchParams.get('slug');
  if (!slug) return NextResponse.json({ slugs: await listPostSlugs() });
  if (!isValidSlug(slug)) return NextResponse.json({ error: 'Invalid slug' }, { status: 400 });

  try {
    return NextResponse.json(await readPostSource(slug));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 404 });
  }
}

// POST multipart: slug, metadata (JSON), body, overwrite ('true'), cover (optional file)
export async function POST(request: NextRequest) {
  if (!isEditorEnabled) return notFound();

  const form = await request.formData();
  const slug = String(form.get('slug') ?? '');
  if (!isValidSlug(slug)) {
    return NextResponse.json(
      { error: 'Slug must be lowercase letters, numbers and dashes' },
      { status: 400 },
    );
  }

  const exists = await fs
    .access(postPath(slug))
    .then(() => true)
    .catch(() => false);
  if (exists && form.get('overwrite') !== 'true') {
    return NextResponse.json({ error: `A post named "${slug}" already exists` }, { status: 409 });
  }

  try {
    const metadata = JSON.parse(String(form.get('metadata'))) as PostMetadata;
    const cover = form.get('cover');
    if (cover instanceof File && cover.size > 0)
      metadata.cover = await writeImage(slug, cover, 'cover');

    await writePost(slug, serializePost(metadata, String(form.get('body') ?? '')));
    return NextResponse.json({ slug, metadata });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
