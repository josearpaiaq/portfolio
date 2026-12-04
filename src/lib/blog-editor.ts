// Server helpers for the dev-only blog editor (/blog/editor). Never used in production.
import fs from 'node:fs/promises';
import path from 'node:path';
import type { PostMetadata } from '@/lib/post-utils';

export const isEditorEnabled = process.env.NODE_ENV === 'development';

const POSTS_DIR = path.join(process.cwd(), 'src/content/blog');
const PUBLIC_DIR = path.join(process.cwd(), 'public');
const METADATA_RE = /^export const metadata = (\{[\s\S]*?^\});\s*$/m;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'avif', 'gif'];

export function isValidSlug(slug: string) {
  return SLUG_RE.test(slug);
}

export function postPath(slug: string) {
  return path.join(POSTS_DIR, `${slug}.mdx`);
}

export async function listPostSlugs() {
  const files = await fs.readdir(POSTS_DIR);
  return files.filter((file) => file.endsWith('.mdx')).map((file) => file.replace(/\.mdx$/, ''));
}

export async function readPostSource(slug: string) {
  const source = await fs.readFile(postPath(slug), 'utf8');
  const match = source.match(METADATA_RE);
  if (!match) throw new Error(`No metadata export found in ${slug}.mdx`);
  // Our own post files on a dev machine: evaluating the object literal is fine here.
  const metadata = new Function(`return ${match[1]}`)() as PostMetadata;
  const body = source.slice((match.index ?? 0) + match[0].length).replace(/^\n+/, '');
  return { metadata, body };
}

// Serializes metadata in the same style as hand-written posts (unquoted keys, single quotes).
function serializeValue(value: unknown): string {
  if (typeof value === 'string') {
    // Prettier style: single quotes unless the string contains one.
    if (value.includes("'") && !value.includes('"')) return JSON.stringify(value);
    return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  }
  if (Array.isArray(value)) return `[${value.map(serializeValue).join(', ')}]`;
  return String(value);
}

export function serializePost(metadata: PostMetadata, body: string) {
  const lines = Object.entries(metadata)
    .filter(([, value]) => value !== undefined && value !== '' && value !== false)
    .filter(([, value]) => !(Array.isArray(value) && value.length === 0))
    .map(([key, value]) => `  ${key}: ${serializeValue(value)},`);
  return `export const metadata = {\n${lines.join('\n')}\n};\n\n${body.trim()}\n`;
}

// Formats with the project's Prettier config so saved files match `npm run prettier`.
export async function writePost(slug: string, content: string) {
  const filepath = postPath(slug);
  const prettier = await import('prettier');
  const options = await prettier.resolveConfig(filepath);
  await fs.writeFile(filepath, await prettier.format(content, { ...options, filepath }), 'utf8');
}

const MAX_IMAGE_WIDTH = 1600;

// Saves an image to public/blog/<slug>/<name>.webp and returns its public path.
// Images live in git forever, so they're resized and compressed first; EXIF (GPS etc.) is stripped.
// GIFs are kept as-is to preserve animation.
export async function writeImage(slug: string, file: File, name: string) {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!IMAGE_EXTENSIONS.includes(extension)) {
    throw new Error(`Image must be one of: ${IMAGE_EXTENSIONS.join(', ')}`);
  }
  const input = Buffer.from(await file.arrayBuffer());
  const { default: sharp } = await import('sharp');
  const [output, outputExtension] =
    extension === 'gif'
      ? [input, 'gif']
      : [
          await sharp(input)
            .rotate() // apply EXIF orientation before it's stripped
            .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
            .webp({ quality: 80 })
            .toBuffer(),
          'webp',
        ];

  const dir = path.join(PUBLIC_DIR, 'blog', slug);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, `${name}.${outputExtension}`), output);
  return `/blog/${slug}/${name}.${outputExtension}`;
}

// Turns an uploaded file name into a safe base name: "My Diagram (1).PNG" → "my-diagram-1".
export function imageBaseName(fileName: string) {
  const base = fileName
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'image';
}
