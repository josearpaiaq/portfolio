# Blog: SEO & Social Distribution Plan

**Goal:** Turn the MDX blog into a steady source of search traffic and social reach (LinkedIn, X, dev communities) that funnels readers to the portfolio and contact form.

**Written:** 2026-11-27

---

## Where we are

Already shipped (see `src/lib/blog.ts`, `src/app/blog/`):

- MDX posts in `src/content/blog/` with `metadata` export (title, description, dates, tags, draft)
- `/blog` index and `/blog/[slug]` static pages, drafts excluded
- Per-post metadata: canonical, OpenGraph `article`, Twitter `summary_large_image`, keywords
- Generated OG image per post, `BlogPosting` JSON-LD
- RSS (`/feed.xml`) and posts in `sitemap.ts`
- Cloudflare Web Analytics (referrers show which network sends traffic)

Gaps:

- Only 1 published post; no publishing cadence
- No share buttons, reading time, visible tags, author box or end-of-post CTA
- No related/next posts → readers bounce after one article
- No X handle in metadata (`twitter.creator` / `twitter.site`)
- JSON-LD is minimal (no `publisher`, `mainEntityOfPage`, author `sameAs`)
- `/blog` index has no OG image of its own
- Not registered in Google Search Console / Bing Webmaster Tools

---

## Phase 1 — On-site SEO polish (small, code)

- [ ] Add X handle to `mediaLinks` and set `twitter.creator` + `twitter.site` in root and post metadata
- [ ] Enrich `BlogPosting` JSON-LD: `mainEntityOfPage`, `publisher`, author `sameAs` (GitHub, LinkedIn, X), `wordCount`
- [ ] Reading time on index + post (computed from the MDX source at build time)
- [ ] Render tags on posts; optional `/blog/tags/[tag]` pages only once there are 5+ posts
- [ ] Show "Updated on" when `updatedAt` is set (freshness signal)
- [ ] OG image for `/blog` index
- [ ] Optional per-post `ogImage` override in metadata for hand-made covers

## Phase 2 — Reader engagement (small, code)

- [ ] Share links (LinkedIn, X, Bluesky, copy link) — plain intent URLs, no third-party SDKs
- [ ] Author box at the end: photo, one-line bio, links, "Let's talk" → `/#contact`
- [ ] "Next / previous post" or 2 related posts by shared tags
- [ ] Latest 2–3 posts teaser on the home page (internal links to the blog)

## Phase 3 — Indexing & measurement (no code / config)

- [ ] Google Search Console: verify domain, submit `/sitemap.xml`
- [ ] Bing Webmaster Tools (import from GSC)
- [ ] Before each share: run the URL through LinkedIn Post Inspector to warm the OG cache
- [ ] Review monthly: Cloudflare referrers + GSC queries → decide next topics

## Phase 4 — Distribution workflow (per post)

The portfolio is always the **canonical** source; everything else points back to it.

1. Publish on the site (`draft: false`), verify OG preview.
2. **Cross-post** to dev.to and Hashnode with `canonical_url` set to the portfolio URL (no duplicate-content penalty, extra reach). Medium optional (import tool sets canonical).
3. **LinkedIn:** native post (hook + 3–5 takeaways + code screenshot), link in the first comment — LinkedIn deprioritizes posts with outbound links in the body.
4. **X / Bluesky:** short thread (hook → 3–4 key points → link in the last post).
5. **Communities when relevant:** Reddit (r/nextjs, r/webdev), Hacker News "Show HN" for projects, Spanish-speaking dev communities.
6. Reply to comments in the first 24h; reuse questions as future topics.

## Phase 5 — Content pipeline

Cadence target: **1 post every 2 weeks** (sustainable > ambitious). Each post: one concrete problem, real code from this repo or work, a clear takeaway.

Candidate topics (drawn from this repo):

- [x] Rate limiting a Next.js contact form on Netlify (published 2026-10-14)
- [ ] Upgrading a portfolio to Next.js 16: what broke and how I fixed it
- [ ] Desktop-only scroll snapping with Tailwind + IntersectionObserver for active nav
- [ ] Generating OG images per blog post with `next/og`
- [ ] An MDX blog in Next.js App Router without a CMS
- [ ] Dependency security remediation: auditing and fixing npm advisories
- [ ] Privacy-friendly analytics on Netlify with Cloudflare Web Analytics
- [ ] Lessons from mobile banking apps with Ionic + Angular (experience-based)

Keyword approach: target long-tail, specific queries ("next.js 16 mdx blog app router") rather than broad ones ("next.js tutorial").

---

## Success metrics (check at 3 months)

- [ ] 6+ published posts
- [ ] Blog pages appearing in GSC with impressions for target queries
- [ ] Measurable referrals from LinkedIn / X / dev.to in Cloudflare
- [ ] At least one contact-form message or recruiter reach-out mentioning a post
