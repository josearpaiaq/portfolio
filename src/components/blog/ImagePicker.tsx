'use client';

import { ImagePlus } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const IMAGE_ACCEPT = '.png,.jpg,.jpeg,.webp,.avif,.gif';

// Cover picker for the dev editor: click or drop an image, preview it, change or remove it.
export default function ImagePicker({
  id,
  src,
  onSelect,
  onRemove,
}: {
  id: string;
  src?: string;
  onSelect: (file: File) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const pick = (file?: File) => {
    if (file?.type.startsWith('image/')) onSelect(file);
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        pick(event.dataTransfer.files[0]);
      }}
    >
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        onChange={(event) => {
          pick(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      {src ? (
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- local/blob preview */}
          <img
            src={src}
            alt=""
            className={cn(
              'aspect-[1200/630] w-40 shrink-0 rounded-md border border-border object-cover',
              dragging && 'ring-2 ring-ring',
            )}
          />
          <div className="flex flex-col items-start gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
            >
              Change
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn(
            'flex w-full flex-col items-center gap-1 rounded-md border border-dashed border-input px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-ring hover:text-foreground',
            dragging && 'border-ring bg-muted text-foreground',
          )}
        >
          <ImagePlus className="h-5 w-5" />
          Click or drop an image
          <span className="font-mono text-xs">1200×630 works best</span>
        </button>
      )}
    </div>
  );
}
