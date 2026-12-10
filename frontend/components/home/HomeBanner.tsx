import Link from "next/link";

import { formatPublicDate } from "@/app/lib/public-date";
import { ui } from "@/app/lib/ui-text";
import { ArticleImage } from "@/components/public/article-image";
import type { PublicArticleSummary as Story } from "@/components/public/homepage-news";

function articleUrl(story: Story) {
  return `/articles/${encodeURIComponent(story.slug)}`;
}

function Published({ story }: { story: Story }) {
  return story.publishedAt && (
    <time dateTime={story.publishedAt.toISOString()} className="block text-news-metadata text-muted-foreground">
      {formatPublicDate(story.publishedAt)}
    </time>
  );
}

function Topic({ story }: { story: Story }) {
  return (
    <Link href={`/category/${encodeURIComponent(story.category.slug)}`}
      className="text-base font-semibold text-accent hover:underline">
      {story.category.name}
    </Link>
  );
}

export function HomeBanner({ lead, supporting, latest }: {
  lead: Story;
  supporting: readonly Story[];
  latest: readonly Story[];
}) {
  return (
    <section aria-labelledby="home-lead" className="public-container front-page py-5 md:py-7">
      <article className="front-lead min-w-0">
        <Link href={articleUrl(lead)} aria-label={lead.title} className="block">
          <ArticleImage src={lead.featuredImage} alt={lead.featuredImageAlt} title={lead.title} priority
            sizes="(min-width: 1344px) 620px, (min-width: 1024px) 49vw, (min-width: 768px) 63vw, 100vw"
            className="aspect-video rounded-none" />
        </Link>
        <div className="mt-3"><Topic story={lead} /></div>
        <h1 id="home-lead" className="mt-1 text-news-lead leading-[1.32] font-bold [overflow-wrap:anywhere]">
          <Link className="transition-colors hover:text-primary" href={articleUrl(lead)}>{lead.title}</Link>
        </h1>
        {lead.excerpt && <p className="mt-2 line-clamp-3 text-lg leading-relaxed [overflow-wrap:anywhere]">{lead.excerpt}</p>}
        <div className="mt-3"><Published story={lead} /></div>
      </article>

      {supporting.length > 0 && (
        <div className="front-support min-w-0 divide-y divide-border">
          {supporting.map((story, index) => (
            <article key={story.id} className="py-4 first:pt-0 last:pb-0">
              <Link href={articleUrl(story)} className="group grid grid-cols-[minmax(0,1fr)_5.5rem] items-start gap-3 sm:grid-cols-[minmax(0,1fr)_7rem] md:grid-cols-[minmax(0,1fr)_4.5rem]">
                <h2 className={`${index === 0 ? "lg:col-span-full" : ""} text-news-card leading-snug md:text-news-compact xl:text-news-card font-semibold [overflow-wrap:anywhere] transition-colors group-hover:text-primary`}>{story.title}</h2>
                <div className={index === 0 ? "lg:order-first lg:col-span-full" : ""}>
                  <ArticleImage src={story.featuredImage} alt="" sizes={index === 0 ? "(min-width: 1344px) 295px, (min-width: 1024px) 23vw, 100px" : "100px"}
                    className={index === 0 ? "aspect-[4/3] rounded-none lg:aspect-video" : "aspect-[4/3] rounded-none"} />
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}

      {latest.length > 0 && (
        <aside aria-labelledby="home-latest" className="front-latest min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-primary pb-2">
            <h2 id="home-latest" className="text-2xl font-bold text-primary">{ui.articleLatest}</h2>
            <Link href="/news" className="text-sm font-medium text-primary hover:underline">{ui.articleViewAll}</Link>
          </div>
          <ul className="divide-y divide-border">
            {latest.map(story => (
              <li key={story.id} className="py-3">
                <Published story={story} />
                <h3 className="mt-1 text-news-compact font-semibold [overflow-wrap:anywhere]">
                  <Link href={articleUrl(story)} className="transition-colors hover:text-primary">{story.title}</Link>
                </h3>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </section>
  );
}
