'use client';

import { Check, Link as LinkIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

// Plain share-intent URLs: no third-party scripts or trackers.
export default function ShareLinks({
  url,
  title,
  via,
}: {
  url: string;
  title: string;
  via: string;
}) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const links = [
    {
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      label: 'X',
      href: `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodedUrl}&via=${via}`,
    },
  ];

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <p className="mr-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">Share</p>
      {links.map(({ label, href }) => (
        <Button key={label} asChild variant="outline" size="sm">
          <a href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        </Button>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={copy}>
        {copied ? <Check className="mr-2 h-4 w-4" /> : <LinkIcon className="mr-2 h-4 w-4" />}
        <span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span>
      </Button>
    </div>
  );
}
