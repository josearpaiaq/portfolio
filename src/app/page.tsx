import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import ThemeToggle from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { aboutCopy, aboutFacts, contactEmail, jobs, mediaLinks, projects } from '@/constants';
import { formatPostDate, getPosts } from '@/lib/blog';

const navLinks = [
  { href: '#about', label: 'About' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '/blog', label: 'Blog' },
];

const stack = ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Angular', 'Ionic', 'Go'];

export default async function HomePage() {
  const posts = await getPosts();
  const latestPost = posts[0];
  const featuredProjects = projects
    .filter((project) => project.featured)
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity));

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur">
        <nav className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <Link href="/" className="font-mono text-sm font-semibold">
            jose<span className="text-highlight">.</span>arpaia
          </Link>
          <div className="flex items-center gap-1">
            <ul className="flex items-center gap-1">
              {navLinks.map(({ href, label }) => (
                <li key={href} className={href === '/blog' ? undefined : 'hidden sm:block'}>
                  <a
                    href={href}
                    className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <ThemeToggle />
            <Button asChild size="sm" className="ml-1">
              <a href="#contact">Contact</a>
            </Button>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="absolute inset-0 [background-image:radial-gradient(hsl(var(--muted-foreground)/0.25)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]"
          />
          <div
            aria-hidden="true"
            className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-primary/20 blur-3xl"
          />

          <div className="relative mx-auto grid min-h-[calc(100svh-3.5rem)] max-w-5xl content-center items-center gap-12 px-6 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
            <div className="flex min-w-0 flex-col gap-6">
              {latestPost && (
                <Link
                  href={`/blog/${latestPost.slug}`}
                  className="group flex w-fit max-w-full items-center gap-2 rounded-full border border-border bg-background/60 py-1 pl-1 pr-3 text-xs text-muted-foreground backdrop-blur transition-colors hover:border-highlight/50 hover:text-foreground"
                >
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-primary px-2 py-0.5 font-medium text-primary-foreground">
                    New post
                  </span>
                  <span className="truncate">{latestPost.title}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </Link>
              )}

              <div className="flex flex-col gap-3">
                <p className="text-lg text-muted-foreground">
                  Hi, I&apos;m Jose Arpaia Quintero 👋
                </p>
                <h1 className="text-balance text-4xl font-bold tracking-tight md:text-6xl">
                  I build <span className="text-highlight">fast, accessible</span> web and mobile
                  apps.
                </h1>
              </div>

              <p className="max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground">
                Full stack developer based in Panamá with 5+ years shipping products with React,
                Next.js and TypeScript. Currently building banking apps at BlueCore.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <a href="#projects">View my work</a>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="/jose-arpaia-resume.pdf" download>
                    <Download className="mr-2 h-4 w-4" />
                    Download CV
                  </a>
                </Button>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <a href={mediaLinks.github} className="hover:text-foreground">
                  GitHub
                </a>
                <a href={mediaLinks.linkedin} className="hover:text-foreground">
                  LinkedIn
                </a>
                <a href={mediaLinks.x} className="hover:text-foreground">
                  X
                </a>
              </div>
            </div>

            <ProfileCard />
          </div>
        </section>

        <div className="mx-auto flex max-w-3xl flex-col gap-28 px-6 py-24 md:gap-36 md:py-32">
          <Section id="about" title="About">
            <div className="flex flex-col gap-4 leading-relaxed text-muted-foreground">
              {aboutCopy.paragraphs.map((paragraph, index) => (
                <p key={index}>
                  {paragraph.lead}
                  {paragraph.link && (
                    <>
                      {' '}
                      <a
                        href={paragraph.link.url}
                        className="font-medium text-foreground underline underline-offset-4 hover:text-highlight"
                      >
                        {paragraph.link.text}
                      </a>
                    </>
                  )}
                  {paragraph.tail}
                </p>
              ))}
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 text-sm sm:grid-cols-4">
              {aboutFacts.map(({ label, value }) => (
                <div key={label}>
                  <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    {label}
                  </dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm text-muted-foreground">
              <span className="font-mono text-xs uppercase tracking-wider">Stack · </span>
              {stack.join(', ')}
            </p>
          </Section>

          <Section id="experience" title="Experience">
            <ol className="flex flex-col gap-10">
              {jobs.map((job) => (
                <li key={job.company} className="grid gap-2 sm:grid-cols-[9rem_1fr] sm:gap-6">
                  <p className="pt-0.5 font-mono text-xs text-muted-foreground">
                    {job.startDate} — {job.endDate}
                  </p>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-semibold">
                      {job.position} ·{' '}
                      <a href={job.url} className="hover:text-highlight">
                        {job.company}
                      </a>
                    </h3>
                    <p className="leading-relaxed text-muted-foreground">{job.description}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {job.tags?.join(' · ')}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <Section
            id="projects"
            title="Projects"
            action={
              <Link
                href="/projects"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                All projects →
              </Link>
            }
          >
            <ul className="flex flex-col divide-y divide-border">
              {featuredProjects.map((project) => (
                <li key={project.slug} className="flex flex-col gap-2 py-5 first:pt-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-semibold">
                      <Link href={`/projects/${project.slug}`} className="hover:text-highlight">
                        {project.title}
                      </Link>
                    </h3>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">
                      {project.status}
                    </span>
                  </div>
                  <p className="line-clamp-2 leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span className="font-mono text-xs text-muted-foreground">
                      {project.tags?.join(' · ')}
                    </span>
                    {project.url && (
                      <a
                        href={project.url}
                        className="inline-flex items-center hover:text-highlight"
                      >
                        Live <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                    {project.repo && (
                      <a
                        href={project.repo}
                        className="inline-flex items-center hover:text-highlight"
                      >
                        Code <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          {latestPost && (
            <Section
              id="writing"
              title="Writing"
              action={
                <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground">
                  All posts →
                </Link>
              }
            >
              <article className="group flex flex-col gap-4">
                <Link
                  href={`/blog/${latestPost.slug}`}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="relative aspect-[1200/630] overflow-hidden rounded-lg border border-border bg-muted"
                >
                  {/* Falls back to the generated OG image when the post has no cover. */}
                  <Image
                    src={latestPost.cover ?? `/blog/${latestPost.slug}/opengraph-image`}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 704px, 100vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </Link>
                <div className="flex flex-col gap-2">
                  <p className="flex gap-x-2 font-mono text-xs text-muted-foreground">
                    <time dateTime={latestPost.publishedAt}>
                      {formatPostDate(latestPost.publishedAt)}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span>{latestPost.readingTime} min read</span>
                  </p>
                  <h3 className="text-balance text-2xl font-bold tracking-tight">
                    <Link
                      href={`/blog/${latestPost.slug}`}
                      className="transition-colors hover:text-highlight"
                    >
                      {latestPost.title}
                    </Link>
                  </h3>
                  <p className="leading-relaxed text-muted-foreground">{latestPost.description}</p>
                </div>
              </article>

              <ul className="mt-8 flex flex-col gap-3 border-t border-border pt-6 empty:hidden">
                {posts.slice(1, 4).map((post) => (
                  <li key={post.slug} className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-6">
                    <time
                      dateTime={post.publishedAt}
                      className="pt-0.5 font-mono text-xs text-muted-foreground"
                    >
                      {formatPostDate(post.publishedAt)}
                    </time>
                    <Link href={`/blog/${post.slug}`} className="hover:text-highlight">
                      {post.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section id="contact" title="Contact">
            <p className="mb-6 leading-relaxed text-muted-foreground">
              Have a project or a role in mind? Send me a message or write to{' '}
              <a href={`mailto:${contactEmail}`} className="text-foreground hover:text-highlight">
                {contactEmail}
              </a>
              .
            </p>
            <ContactForm />
          </Section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function Section({
  id,
  title,
  action,
  children,
}: {
  id: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.3em] text-highlight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

// Editor-window card with a tiny "profile" object: the hero's visual anchor.
function ProfileCard() {
  const k = 'text-muted-foreground';
  const s = 'text-highlight';
  return (
    <div className="hidden rounded-xl border border-border bg-card/80 shadow-2xl shadow-primary/5 backdrop-blur md:block">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-muted-foreground/30" />
        <span className="h-3 w-3 rounded-full bg-muted-foreground/30" />
        <span className="h-3 w-3 rounded-full bg-muted-foreground/30" />
        <span className="ml-2 font-mono text-xs text-muted-foreground">jose.ts</span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-sm leading-7">
        <code>
          <span className={k}>const</span> jose = {'{'}
          {'\n'}
          {'  '}role: <span className={s}>&apos;Full Stack Developer&apos;</span>,{'\n'}
          {'  '}location: <span className={s}>&apos;Panamá&apos;</span>,{'\n'}
          {'  '}stack: [<span className={s}>&apos;React&apos;</span>,{' '}
          <span className={s}>&apos;Next.js&apos;</span>,{' '}
          <span className={s}>&apos;TypeScript&apos;</span>],{'\n'}
          {'  '}currently: <span className={s}>&apos;@ BlueCore&apos;</span>,{'\n'}
          {'  '}openToWork: <span className="font-semibold text-highlight">true</span>,{'\n'}
          {'}'};
          <span className="ml-1 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-highlight motion-reduce:animate-none" />
        </code>
      </pre>
    </div>
  );
}
