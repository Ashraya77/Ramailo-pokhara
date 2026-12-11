import type { Metadata } from "next";

import { listHomepageCategories, listPublicArticles } from "@/app/lib/services/laravel-public";

import { stripHtmlToText } from "@/app/lib/text";
import { siteConfig } from "@/app/lib/site-config";
import { getSiteStructuredData } from "@/app/lib/structured-data";
import { CategorySection } from "@/components/home/category-section";
import { BreakingStrip } from "@/components/home/breaking-strip";
import { HomeBanner } from "@/components/home/HomeBanner";
import {
  type PublicArticleSummary,
} from "@/components/public/homepage-news";
import type { PublicCategory } from "@/components/public/category-navigation";
import { JsonLd } from "@/components/public/json-ld";

const homeUrl = new URL("/", siteConfig.url);

export const metadata: Metadata = {
  title: { absolute: siteConfig.name },
  description: siteConfig.description,
  alternates: { canonical: homeUrl },
  openGraph: {
    type: "website",
    title: siteConfig.name,
    description: siteConfig.description,
    url: homeUrl,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
  },
  twitter: {
    card: "summary",
    title: siteConfig.name,
    description: siteConfig.description,
  },
};

function takeUnique<T extends PublicArticleSummary>(
  articles: readonly T[],
  used: Set<string>,
  limit: number,
): T[] {
  const selected: T[] = [];

  for (const article of articles) {
    if (used.has(article.id)) continue;
    used.add(article.id);
    selected.push(article);
    if (selected.length === limit) break;
  }

  return selected;
}

export default async function HomePage() {
  const [breakingResult, featuredResult, latestResult, homepageCategories] =
    await Promise.all([
      listPublicArticles({ page: 1, limit: 8, breaking: true }),
      listPublicArticles({ page: 1, limit: 12, featured: true }),
      listPublicArticles({ page: 1, limit: 36 }),
      listHomepageCategories(6),
    ]);

  const latestFeaturedStories = latestResult.articles.slice(0, 3);

  const used = new Set<string>(latestFeaturedStories.map((article) => article.id));
  const leadPool = [...featuredResult.articles, ...latestResult.articles];
  // Preserve the CMS lead choice from the previous featured section.
  const lead = takeUnique(leadPool, used, 1)[0] ?? leadPool[0];
  const openingWords = lead && !lead.excerpt?.trim()
    ? stripHtmlToText(lead.content ?? "").split(/\s+/, 33)
    : [];
  const excerpt = lead?.excerpt?.trim() || openingWords.slice(0, 32).join(" ")
    + (openingWords.length > 32 ? "…" : "");
  const secondary = takeUnique(leadPool, used, 3);
  const flagged = breakingResult.articles.filter(article => article.isBreaking);
  takeUnique(flagged, used, 6);
  // Keep the sidebar's existing story selection while allowing the strip to
  // include breaking stories already featured elsewhere on the homepage.
  const stripArticles = flagged.length ? flagged : latestResult.articles;
  const latest = takeUnique(
    [...latestFeaturedStories.filter(article => article.id !== lead?.id),
      ...latestResult.articles.filter(article => !used.has(article.id))],
    new Set<string>(),
    5,
  );
  const frontPageIds = new Set([
    ...(lead ? [lead] : []), ...secondary, ...latest, ...stripArticles.slice(0, 6),
  ].map(article => article.id));
  const categoryIds = new Set(homepageCategories
    .find(category => category.slug === "maltimidiyaa")?.articles.map(article => article.id));
  const categories = homepageCategories
    .map((category) => {
      const publicCategory: PublicCategory = {
        name: category.name,
        slug: category.slug,
        color: category.color,
      };

      if (category.slug === "maltimidiyaa") {
        return { category: publicCategory, articles: category.articles };
      }
      const available = takeUnique(category.articles, new Set(categoryIds), 6);
      const fresh = available.filter(article => !frontPageIds.has(article.id));
      // Keep a populated category discoverable even if all its stories led the page.
      const articles = fresh.length ? fresh : available.slice(0, 1);
      articles.forEach(article => categoryIds.add(article.id));
      return { category: publicCategory, articles };
    })
    .filter((section) => section.articles.length > 0);

  return (
    <>
      <JsonLd data={getSiteStructuredData()} />
      <BreakingStrip articles={stripArticles.slice(0, 6).map(({ slug, title }) => ({ slug, title }))} breaking={flagged.length > 0} />
      {lead && <HomeBanner lead={{ ...lead, excerpt }} supporting={secondary} latest={latest} />}
      <div className="public-container editorial-section-stack py-[var(--section-space)]">
        {categories.map(({ category, articles }, index) => (
          <CategorySection
            key={category.slug}
            category={category}
            articles={articles}
            index={index}
          />
        ))}
      </div>
    </>
  );
}
