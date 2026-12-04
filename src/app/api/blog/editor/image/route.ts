import { NextResponse, type NextRequest } from 'next/server';
import { imageBaseName, isEditorEnabled, isValidSlug, writeImage } from '@/lib/blog-editor';

// POST multipart: slug, file → { src } (an image used inside a post body)
export async function POST(request: NextRequest) {
  if (!isEditorEnabled) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const form = await request.formData();
  const slug = String(form.get('slug') ?? '');
  const file = form.get('file');
  if (!isValidSlug(slug)) {
    return NextResponse.json({ error: 'Set a valid slug before adding images' }, { status: 400 });
  }
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'No image received' }, { status: 400 });
  }

  try {
    return NextResponse.json({ src: await writeImage(slug, file, imageBaseName(file.name)) });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
