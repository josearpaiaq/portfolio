'use client';

import { run } from '@mdx-js/mdx';
import { ImagePlus } from 'lucide-react';
import type { MDXContent } from 'mdx/types';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as runtime from 'react/jsx-runtime';
import ImagePicker, { IMAGE_ACCEPT } from '@/components/blog/ImagePicker';
import PostHeader from '@/components/blog/PostHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useMDXComponents } from '@/mdx-components';
import { countWords, getReadingTime, type PostMetadata } from '@/lib/post-utils';

const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const emptyMetadata = (): PostMetadata => ({
  title: '',
  description: '',
  publishedAt: today(),
  tags: [],
  draft: true,
});

type Status = { kind: 'idle' | 'saving' | 'saved' | 'error'; message?: string };

export default function PostEditor() {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [loadedSlug, setLoadedSlug] = useState<string | null>(null);
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [metadata, setMetadata] = useState<PostMetadata>(emptyMetadata);
  const [tagsInput, setTagsInput] = useState('');
  const [body, setBody] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [Content, setContent] = useState<MDXContent | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const components = useMDXComponents();
  const readingTime = getReadingTime(countWords(body));
  const effectiveSlug = slugTouched || loadedSlug ? slug : slugify(metadata.title);

  const refreshSlugs = () =>
    fetch('/api/blog/editor')
      .then((res) => res.json())
      .then((data: { slugs: string[] }) => setSlugs(data.slugs));

  useEffect(() => {
    refreshSlugs();
    // "Edit post" links open the editor with ?slug=<post>.
    const slugParam = new URLSearchParams(window.location.search).get('slug');
    if (slugParam) loadPost(slugParam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recompile the preview shortly after typing stops.
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/blog/editor/preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ source: body }),
          signal: controller.signal,
        });
        const data = (await res.json()) as { code?: string; error?: string };
        if (!data.code) throw new Error(data.error ?? 'Could not compile');
        const { default: Compiled } = await run(data.code, {
          ...runtime,
          baseUrl: window.location.href,
        });
        setContent(() => Compiled);
        setPreviewError(null);
      } catch (error) {
        if ((error as Error).name !== 'AbortError') setPreviewError((error as Error).message);
      }
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [body]);

  useEffect(() => {
    if (!coverFile) return setCoverPreview(null);
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  const update = <K extends keyof PostMetadata>(key: K, value: PostMetadata[K]) =>
    setMetadata((prev) => ({ ...prev, [key]: value }));

  const loadPost = async (value: string) => {
    setStatus({ kind: 'idle' });
    setCoverFile(null);
    if (!value) {
      setLoadedSlug(null);
      setSlug('');
      setSlugTouched(false);
      setMetadata(emptyMetadata());
      setTagsInput('');
      setBody('');
      return;
    }
    const res = await fetch(`/api/blog/editor?slug=${encodeURIComponent(value)}`);
    const data = (await res.json()) as { metadata: PostMetadata; body: string; error?: string };
    if (!res.ok) return setStatus({ kind: 'error', message: data.error });
    setLoadedSlug(value);
    setSlug(value);
    setMetadata(data.metadata);
    setTagsInput((data.metadata.tags ?? []).join(', '));
    setBody(data.body);
  };

  // closeAfter: leave the editor for the post (or /blog for drafts, which have no page).
  const save = async (closeAfter = false) => {
    setStatus({ kind: 'saving' });
    const tags = tagsInput
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
    const form = new FormData();
    form.set('slug', effectiveSlug);
    form.set('metadata', JSON.stringify({ ...metadata, tags }));
    form.set('body', body);
    form.set('overwrite', String(loadedSlug === effectiveSlug));
    if (coverFile) form.set('cover', coverFile);

    const res = await fetch('/api/blog/editor', { method: 'POST', body: form });
    const data = (await res.json()) as { metadata?: PostMetadata; error?: string };
    if (!res.ok || !data.metadata) return setStatus({ kind: 'error', message: data.error });
    if (closeAfter) {
      window.location.assign(data.metadata.draft ? '/blog' : `/blog/${effectiveSlug}`);
      return;
    }

    setMetadata(data.metadata);
    setCoverFile(null);
    setLoadedSlug(effectiveSlug);
    setSlug(effectiveSlug);
    setStatus({ kind: 'saved', message: `Saved src/content/blog/${effectiveSlug}.mdx` });
    refreshSlugs();
  };

  // Uploads an image to public/blog/<slug>/ and inserts its Markdown at the cursor.
  const insertImage = async (file?: File) => {
    if (!file?.type.startsWith('image/')) return;
    const form = new FormData();
    form.set('slug', effectiveSlug);
    form.set('file', file);
    const res = await fetch('/api/blog/editor/image', { method: 'POST', body: form });
    const data = (await res.json()) as { src?: string; error?: string };
    if (!data.src) return setStatus({ kind: 'error', message: data.error });

    const textarea = bodyRef.current;
    const start = textarea?.selectionStart ?? body.length;
    const end = textarea?.selectionEnd ?? body.length;
    const snippet = `\n![Describe the image](${data.src})\n`;
    setBody((prev) => prev.slice(0, start) + snippet + prev.slice(end));
  };

  const previewMetadata = useMemo(
    () => ({
      ...metadata,
      title: metadata.title || 'Untitled post',
      tags: tagsInput
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      cover: coverPreview ?? metadata.cover,
    }),
    [metadata, tagsInput, coverPreview],
  );

  return (
    <div className="grid min-h-0 flex-1 lg:grid-cols-2">
      <form
        className="flex min-h-0 flex-col gap-4 overflow-y-auto border-b border-border p-6 lg:border-b-0 lg:border-r"
        onSubmit={(event) => {
          event.preventDefault();
          const submitter = (event.nativeEvent as SubmitEvent)
            .submitter as HTMLButtonElement | null;
          save(submitter?.value === 'close');
        }}
      >
        <Field label="Open" htmlFor="open">
          <select
            id="open"
            value={loadedSlug ?? ''}
            onChange={(event) => loadPost(event.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">New post</option>
            {slugs.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Title" htmlFor="title">
          <Input
            id="title"
            value={metadata.title}
            onChange={(event) => update('title', event.target.value)}
            required
          />
        </Field>

        <Field label="Slug" htmlFor="slug" hint={`/blog/${effectiveSlug || '…'}`}>
          <Input
            id="slug"
            value={effectiveSlug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(slugify(event.target.value));
            }}
            required
          />
        </Field>

        <Field label="Description" htmlFor="description" hint="Used for SEO and social previews">
          <Textarea
            id="description"
            rows={2}
            value={metadata.description}
            onChange={(event) => update('description', event.target.value)}
            required
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Published" htmlFor="publishedAt">
            <Input
              id="publishedAt"
              type="date"
              value={metadata.publishedAt}
              onChange={(event) => update('publishedAt', event.target.value)}
              required
            />
          </Field>
          <Field label="Updated (optional)" htmlFor="updatedAt">
            <Input
              id="updatedAt"
              type="date"
              value={metadata.updatedAt ?? ''}
              onChange={(event) => update('updatedAt', event.target.value || undefined)}
            />
          </Field>
        </div>

        <Field label="Tags" htmlFor="tags" hint="Comma separated">
          <Input
            id="tags"
            value={tagsInput}
            onChange={(event) => setTagsInput(event.target.value)}
          />
        </Field>

        <Field label="Cover image (optional)" htmlFor="cover">
          <ImagePicker
            id="cover"
            src={coverPreview ?? metadata.cover}
            onSelect={setCoverFile}
            onRemove={() => {
              setCoverFile(null);
              update('cover', undefined);
            }}
          />
        </Field>
        {(coverPreview || metadata.cover) && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Cover alt text" htmlFor="coverAlt" hint="What the image shows">
              <Input
                id="coverAlt"
                value={metadata.coverAlt ?? ''}
                onChange={(event) => update('coverAlt', event.target.value || undefined)}
              />
            </Field>
            <Field label="Credit" htmlFor="coverCredit" hint="If the image isn't yours">
              <Input
                id="coverCredit"
                placeholder="Photo by Jane Doe on Unsplash"
                value={metadata.coverCredit ?? ''}
                onChange={(event) => update('coverCredit', event.target.value || undefined)}
              />
            </Field>
            <Field
              label="Credit link (optional)"
              htmlFor="coverCreditUrl"
              className="sm:col-span-2"
            >
              <Input
                id="coverCreditUrl"
                type="url"
                placeholder="https://unsplash.com/photos/…"
                value={metadata.coverCreditUrl ?? ''}
                onChange={(event) => update('coverCreditUrl', event.target.value || undefined)}
              />
            </Field>
          </div>
        )}

        <Field
          label="Content (MDX)"
          htmlFor="body"
          className="flex-1"
          action={
            <>
              <input
                ref={imageInputRef}
                type="file"
                accept={IMAGE_ACCEPT}
                className="sr-only"
                tabIndex={-1}
                onChange={(event) => {
                  insertImage(event.target.files?.[0]);
                  event.target.value = '';
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => imageInputRef.current?.click()}
              >
                <ImagePlus className="mr-2 h-4 w-4" />
                Insert image
              </Button>
            </>
          }
        >
          <Textarea
            id="body"
            ref={bodyRef}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onDrop={(event) => {
              const file = event.dataTransfer.files[0];
              if (!file) return;
              event.preventDefault();
              insertImage(file);
            }}
            className="min-h-[24rem] flex-1 font-mono text-sm"
            placeholder={'Write in Markdown/MDX…\n\n## A heading\n\n```ts\nconst x = 1;\n```'}
          />
        </Field>

        <div className="sticky bottom-0 -mx-6 -mb-6 flex flex-wrap items-center gap-3 border-t border-border bg-background px-6 py-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={metadata.draft ?? false}
              onChange={(event) => update('draft', event.target.checked)}
            />
            Draft (hidden from the blog)
          </label>
          <Button
            type="submit"
            variant="outline"
            disabled={status.kind === 'saving'}
            className="ml-auto"
          >
            {status.kind === 'saving' ? 'Saving…' : 'Save'}
          </Button>
          <Button type="submit" value="close" disabled={status.kind === 'saving'}>
            Save &amp; close
          </Button>
          {status.message && (
            <p
              role="status"
              className={
                status.kind === 'error'
                  ? 'w-full text-sm text-destructive'
                  : 'w-full text-sm text-muted-foreground'
              }
            >
              {status.message}
            </p>
          )}
        </div>
      </form>

      <div className="min-h-0 overflow-y-auto">
        <article className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10 md:px-10">
          <PostHeader {...previewMetadata} readingTime={readingTime} />
          {previewError ? (
            <pre className="whitespace-pre-wrap rounded-md border border-destructive p-4 text-sm text-destructive">
              {previewError}
            </pre>
          ) : (
            <div className="prose max-w-none">{Content && <Content components={components} />}</div>
          )}
        </article>
      </div>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  action,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ''}`}>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={htmlFor}>{label}</Label>
        {hint && <span className="font-mono text-xs text-muted-foreground">{hint}</span>}
        {action}
      </div>
      {children}
    </div>
  );
}
