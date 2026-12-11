import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { normalizeArticleMetadataImage } from "@/app/lib/article-metadata-image";
import { listAllPublicArticles } from "@/app/lib/services/laravel-public";

import { siteConfig } from "@/app/lib/site-config";
import { slugify } from "@/app/lib/slug";
import {
  getBreadcrumbStructuredData,
  getOrganizationNode,
  type NewsArticleStructuredData,
} from "@/app/lib/structured-data";

import { ArticleActions, ReadingProgress } from "@/components/public/article-reading-tools";
import "./reading.css";
import { ArticleContent } from "@/components/public/article-content";
import { ArticleHeader } from "@/components/public/article-header";
import { ArticleImage } from "@/components/public/article-image";
import { JsonLd } from "@/components/public/json-ld";
import { LatestNewsSidebar } from "@/components/public/latest-news-sidebar";
import { RelatedNewsSection } from "@/components/public/related-news-section";
import { YouTubeEmbed } from "@/components/public/youtube-embed";

import {
  getArticlePageData,
  getLatestArticleSidebarData,
  getMostReadSidebarData,
  getRelatedArticlePageData,
} from "./article-data";

type ArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = slugify(rawSlug);
  const article = slug ? await getArticlePageData(slug) : null;

  if (!article || !article.publishedAt) {
    notFound();
  }

  const title = article.metaTitle ?? article.title;
  const description =
    article.metaDescription ?? article.excerpt ?? siteConfig.description;

  const canonicalUrl = new URL(
    `/articles/${encodeURIComponent(article.slug)}/`,
    siteConfig.url,
  );

  const image = normalizeArticleMetadataImage(article.featuredImage);
  const imageAlt = article.featuredImageAlt?.trim() || article.title;

  const titleSuffix = ` | ${siteConfig.name}`;

  const metadataTitle = title.toLocaleLowerCase().endsWith(
    titleSuffix.toLocaleLowerCase(),
  )
    ? { absolute: title }
    : title;

  return {
    title: metadataTitle,
    description,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type: "article",
      title,
      description,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      publishedTime: article.publishedAt.toISOString(),
      modifiedTime: article.updatedAt?.getTime() > 0 ? article.updatedAt.toISOString() : undefined,
      authors: article.author?.name?.trim() ? [article.author.name] : undefined,
      section: article.category.name,
      images: image ? [{ url: image, alt: imageAlt }] : undefined,
    },

    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [{ url: image, alt: imageAlt }] : undefined,
    },

    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug: rawSlug } = await params;

  const slug = slugify(rawSlug);

  if (!slug) {
    notFound();
  }

  const article = await getArticlePageData(slug);

  if (!article || !article.publishedAt) {
    notFound();
  }

  const [relatedResult, latestResult, popularResult] = await Promise.allSettled([
    getRelatedArticlePageData(article.id, article.category.id),
    getLatestArticleSidebarData(article.id),
    getMostReadSidebarData(),
  ]);
  const relatedArticles = relatedResult.status === "fulfilled" ? relatedResult.value : [];
  const excluded = new Set([article.id, ...relatedArticles.map(story => story.id)]);
  const recent = latestResult.status === "fulfilled"
    ? latestResult.value.filter(story => !excluded.has(story.id)) : [];
  const ranked = popularResult.status === "fulfilled"
    ? popularResult.value.filter(story => !excluded.has(story.id)) : [];
  const popularArticles = ranked.slice(0, 4);
  const rankedIds = new Set(popularArticles.map(story => story.id));
  const latestArticles = recent.filter(story => !rankedIds.has(story.id)).slice(0, 4);
  const hasSidebar = Boolean(latestArticles.length || popularArticles.length);

  const publishedAt = article.publishedAt;

  const canonicalUrl = new URL(
    `/articles/${encodeURIComponent(article.slug)}/`,
    siteConfig.url,
  );

  const categoryUrl = new URL(
    `/category/${encodeURIComponent(article.category.slug)}`,
    siteConfig.url,
  );

  const metadataImage = normalizeArticleMetadataImage(article.featuredImage);

  const description =
    article.metaDescription ?? article.excerpt ?? siteConfig.description;

  const articleStructuredData: NewsArticleStructuredData = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description,
    datePublished: publishedAt.toISOString(),
    dateModified: article.updatedAt?.getTime() > 0 ? article.updatedAt.toISOString() : undefined,
    mainEntityOfPage: canonicalUrl.href,
    author: article.author?.name?.trim() ? { "@type": "Person", name: article.author.name } : undefined,
    publisher: getOrganizationNode(),
    articleSection: article.category.name,
    inLanguage: siteConfig.locale,
    image: metadataImage ? [metadataImage.href] : undefined,
  };

  const breadcrumbStructuredData = getBreadcrumbStructuredData([
    {
      name: "गृहपृष्ठ",
      url: new URL("/", siteConfig.url),
    },
    {
      name: article.category.name,
      url: categoryUrl,
    },
    {
      name: article.title,
      url: canonicalUrl,
    },
  ]);



  return (
    <>
      <JsonLd data={articleStructuredData} />
      <JsonLd data={breadcrumbStructuredData} />
      <ReadingProgress />
      <div className="public-container py-5 md:py-9">
        <div className={`mx-auto grid items-start gap-8 xl:gap-12 ${hasSidebar
          ? "max-w-[72rem] lg:grid-cols-[minmax(0,48rem)_minmax(17.5rem,20rem)]"
          : "max-w-3xl"}`}>
          <article id="reading-article" className="mx-auto w-full min-w-0 max-w-3xl">
            <ArticleHeader article={{ ...article, publishedAt }} />
            <ArticleActions key={article.id} title={article.title} url={canonicalUrl.href} />
            {article.featuredImage && (
              <figure className="reading-photo mb-6">
                <ArticleImage src={article.featuredImage} alt={article.featuredImageAlt}
                  title={article.title} priority sizes="(min-width: 1280px) 768px, (min-width: 1024px) 65vw, (min-width: 800px) 768px, 100vw"
                  className="aspect-[3/2] rounded-none bg-background" />
              </figure>
            )}
            {article.youtubeUrl && (
              <div className="mb-6"><YouTubeEmbed url={article.youtubeUrl} articleTitle={article.title} /></div>
            )}
            <ArticleContent html={article.content} />
          </article>
          <div className="min-w-0 lg:mt-14 empty:hidden">
            <LatestNewsSidebar latest={latestArticles} popular={popularArticles} />
          </div>
        </div>
      </div>
      <RelatedNewsSection articles={relatedArticles} />
    </>
  );
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const articles = await listAllPublicArticles();

  return articles.map((article) => ({ slug: article.slug }));
}
