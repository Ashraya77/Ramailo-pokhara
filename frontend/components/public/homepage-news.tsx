import { BreakingStrip } from "@/components/home/breaking-strip";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { formatPublicDateShort } from "@/app/lib/public-date";
import { ui } from "@/app/lib/ui-text";
import { ArticleImage } from "@/components/public/article-image";
import type { PublicCategory } from "@/components/public/category-navigation";
import { ArticleCard } from "./article-card";
export { ArticleCard } from "./article-card";

export type PublicArticleSummary = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  featuredImage: string | null;
  featuredImageAlt: string | null;
  publishedAt: Date | null;
  views: number;
  youtubeUrl?: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
    color: string | null;
  };
};

type SectionHeadingProps = {
  title: string;
  eyebrow?: string;
  href?: string;
};

export function SectionHeading({ title, eyebrow, href }: SectionHeadingProps) {
  return (
    <div className="editorial-section-heading">
      <div className="min-w-0">
        {eyebrow ? <p className="editorial-kicker">{eyebrow}</p> : null}
        <h2 className="editorial-section-title">{title}</h2>
      </div>
      {href ? (
        <Link className="editorial-more-link" href={href}>
          {ui.articleViewAll} <ArrowRightIcon aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

export function CategoryBadge({
  category,
  linked = true,
}: {
  category: PublicCategory;
  linked?: boolean;
}) {
  if (!linked) {
    return <span className="editorial-category-link">{category.name}</span>;
  }

  return (
    <Link
      href={`/category/${encodeURIComponent(category.slug)}`}
      className="editorial-category-link"
    >
      {category.name}
    </Link>
  );
}

function ArticleCategory({ article }: { article: PublicArticleSummary }) {
  return <CategoryBadge category={article.category} />;
}

function ArticleDate({ date }: { date: Date | null }) {
  if (!date) return null;

  return (
    <time dateTime={date.toISOString()} className="editorial-date">
      {formatPublicDateShort(date)}
    </time>
  );
}

export function LeadStory({ article }: { article: PublicArticleSummary }) {
  return (
    <article className="group">
      <Link
        href={`/articles/${encodeURIComponent(article.slug)}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--public-accent)]"
      >
        <ArticleImage
          src={article.featuredImage}
          alt={article.featuredImageAlt}
          title={article.title}
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="aspect-[16/10] rounded-[2px]"
        />
      </Link>
      <div className="mt-5">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
          <ArticleCategory article={article} />
          <ArticleDate date={article.publishedAt} />
        </div>
        <h1 className="editorial-lead-title">
          <Link href={`/articles/${encodeURIComponent(article.slug)}`}>
            {article.title}
          </Link>
        </h1>
        {article.excerpt ? (
          <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--public-muted)] sm:text-lg">
            {article.excerpt}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export function CompactArticleRow({
  article,
  index,
}: {
  article: PublicArticleSummary;
  index?: number;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-border py-3 first:pt-0 last:border-b-0">
      {index && <span aria-hidden="true" className="editorial-rank">{String(index).padStart(2, "0")}</span>}
      <ArticleCard article={article} variant="text" />
    </div>
  );
}

export function PopularNewsList({
  articles,
}: {
  articles: readonly PublicArticleSummary[];
}) {
  return (
    <ol className="divide-y divide-border">
      {articles.map((article, index) => (
        <li key={article.id} className="grid grid-cols-[2ch_minmax(0,1fr)] items-baseline gap-3 py-3">
          <span aria-hidden="true" className="font-heading text-2xl font-semibold tabular-nums text-primary/65">
            {String(index + 1).padStart(2, "0")}
          </span>
          <ArticleCard article={article} variant="text" />
        </li>
      ))}
    </ol>
  );
}

export function CategorySection({
  category,
  articles,
}: {
  category: PublicCategory;
  articles: readonly PublicArticleSummary[];
}) {
  if (articles.length === 0) return null;

  return (
    <section>
      <SectionHeading
        eyebrow="विशेष फोकस"
        title={category.name}
        href={`/category/${encodeURIComponent(category.slug)}`}
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {articles.map((article, index) => (
          <ArticleCard
            key={article.id}
            article={article}
            variant={index === 0 ? "standard" : "text"}
          />
        ))}
      </div>
    </section>
  );
}

export type HomepageNewsData = {
  breaking: PublicArticleSummary[];
  lead: PublicArticleSummary | null;
  secondary: PublicArticleSummary[];
  sidebar: PublicArticleSummary[];
  latest: PublicArticleSummary[];
  popular: PublicArticleSummary[];
  categories: Array<{
    category: PublicCategory;
    articles: PublicArticleSummary[];
  }>;
};

export async function HomepageNews({ data }: { data: HomepageNewsData }) {
  const hasStories = Boolean(
    data.lead ||
      data.breaking.length ||
      data.secondary.length ||
      data.sidebar.length ||
      data.latest.length ||
      data.popular.length ||
      data.categories.some((section) => section.articles.length),
  );

  if (!hasStories) {
    return (
      <div className="public-container py-20 sm:py-28">
        <div className="max-w-2xl border-y border-[var(--public-border-strong)] py-10">
          <p className="editorial-kicker">{ui.homeNewsroom}</p>
          <h1 className="font-editorial mt-3 text-4xl leading-tight font-bold sm:text-5xl">
            {ui.homeEmptyTitle}
          </h1>
          <p className="mt-4 text-lg leading-8 text-[var(--public-muted)]">
            {ui.homeEmptyDescription}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <BreakingStrip articles={data.breaking.length ? data.breaking : data.latest} breaking={data.breaking.length > 0} />
      <div className="public-container flex flex-col gap-14 py-8 sm:gap-16 sm:py-10 lg:gap-20 lg:py-12">
        {data.lead ? (
          <section aria-label="प्रमुख समाचार" className="editorial-main-grid">
            <div className="min-w-0 lg:border-r lg:border-[var(--public-border)] lg:pr-8">
              <LeadStory article={data.lead} />
            </div>
            {data.secondary.length ? (
              <div className="grid content-start gap-6 sm:grid-cols-2 lg:grid-cols-1">
                {data.secondary.map((article) => (
                  <ArticleCard key={article.id} article={article} variant="horizontal" />
                ))}
              </div>
            ) : null}
            {data.sidebar.length ? (
              <aside className="border-t border-[var(--public-border-strong)] pt-5 lg:border-t-0 lg:border-l lg:border-[var(--public-border)] lg:pt-0 lg:pl-7">
                <p className="editorial-kicker mb-4">{ui.articleLatestUpdates}</p>
                {data.sidebar.map((article) => (
                  <CompactArticleRow key={article.id} article={article} />
                ))}
              </aside>
            ) : null}
          </section>
        ) : null}

        {data.latest.length ? (
          <section>
            <SectionHeading title={ui.articleLatest} eyebrow={ui.articleJustIn} href="/news" />
            <div className="grid gap-x-7 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {data.latest.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </section>
        ) : null}

        {data.popular.length ? (
          <section className="popular-panel">
            <SectionHeading title={ui.articleMostRead} eyebrow={ui.articlePopular} />
            <PopularNewsList articles={data.popular} />
          </section>
        ) : null}

        {data.categories.map(({ category, articles }) => (
          <CategorySection key={category.slug} category={category} articles={articles} />
        ))}
      </div>
    </>
  );
}
