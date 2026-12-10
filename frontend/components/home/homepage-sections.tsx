import Link from "next/link";

import { ui } from "@/app/lib/ui-text";
import {
  ArticleCard,
  CompactArticleRow,
  type PublicArticleSummary,
} from "@/components/public/homepage-news";
import type { PublicCategory } from "@/components/public/category-navigation";

export type CategoryLayout =
  | "lead-sidebar"
  | "three-column"
  | "lead-list"
  | "feature-strip"
  | "dense-grid";

function EditorialSectionHeader({
  title,
  eyebrow,
  href,
  moreLabel,
}: {
  title: string;
  eyebrow?: string;
  href?: string;
  moreLabel?: string;
}) {
  return (
    <div className="editorial-section-heading">
      <div className="min-w-0">
        {eyebrow ? <p className="editorial-kicker">{eyebrow}</p> : null}
        <h2 className="editorial-section-title">{title}</h2>
      </div>
      {href && moreLabel ? (
        <Link className="editorial-more-link" href={href}>
          {moreLabel}
        </Link>
      ) : null}
    </div>
  );
}

function LeadSidebarLayout({
  articles,
}: {
  articles: readonly PublicArticleSummary[];
}) {
  const [lead, ...rest] = articles;
  if (!lead) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,0.9fr)] lg:gap-8">
      <ArticleCard article={lead} variant="featured" />
      <div className="grid content-start gap-5">
        {rest.slice(0, 3).map((article) => (
          <ArticleCard key={article.id} article={article} variant="horizontal" />
        ))}
      </div>
    </div>
  );
}

function ThreeColumnLayout({
  articles,
}: {
  articles: readonly PublicArticleSummary[];
}) {
  if (articles.length === 0) return null;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)]">
      {articles.slice(0, 3).map((article, index) => (
        <ArticleCard
          key={article.id}
          article={article}
          variant={index === 0 ? "standard" : "text"}
        />
      ))}
    </div>
  );
}

function LeadListLayout({
  articles,
}: {
  articles: readonly PublicArticleSummary[];
}) {
  const [lead, ...rest] = articles;
  if (!lead) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(17rem,0.85fr)] lg:gap-8">
      <ArticleCard article={lead} variant="featured" />
      <div className="border-t border-[var(--public-border-strong)] pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
        {rest.slice(0, 4).map((article, index) => (
          <CompactArticleRow key={article.id} article={article} index={index + 1} />
        ))}
      </div>
    </div>
  );
}

function FeatureStripLayout({
  articles,
}: {
  articles: readonly PublicArticleSummary[];
}) {
  const [lead, ...rest] = articles;
  if (!lead) return null;

  return (
    <div className="space-y-7">
      <ArticleCard article={lead} variant="featured" sizes="(min-width: 1344px) 1280px, 100vw" />
      <div className="grid gap-6 md:grid-cols-3">
        {rest.slice(0, 3).map((article) => (
          <ArticleCard key={article.id} article={article} variant="text" />
        ))}
      </div>
    </div>
  );
}

function DenseGridLayout({
  articles,
}: {
  articles: readonly PublicArticleSummary[];
}) {
  const feature = articles.slice(0, 2);
  const rest = articles.slice(2, 6);

  return (
    <div className="grid gap-6">
      {feature.length ? (
        <div className="grid gap-6 md:grid-cols-2">
          {feature.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : null}
      {rest.length ? (
        <div className="grid gap-x-6 border-t border-[var(--public-border)] pt-1 md:grid-cols-2">
          {rest.map((article) => (
            <CompactArticleRow key={article.id} article={article} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function EditorialCategorySection({
  category,
  articles,
  layout,
}: {
  category: PublicCategory;
  articles: readonly PublicArticleSummary[];
  layout: CategoryLayout;
}) {
  if (articles.length === 0) return null;

  return (
    <section>
      <EditorialSectionHeader
        title={category.name}
        href={`/category/${encodeURIComponent(category.slug)}`}
        moreLabel={ui.articleViewAll}
      />
      {layout === "lead-sidebar" ? <LeadSidebarLayout articles={articles} /> : null}
      {layout === "three-column" ? <ThreeColumnLayout articles={articles} /> : null}
      {layout === "lead-list" ? <LeadListLayout articles={articles} /> : null}
      {layout === "feature-strip" ? <FeatureStripLayout articles={articles} /> : null}
      {layout === "dense-grid" ? <DenseGridLayout articles={articles} /> : null}
    </section>
  );
}
