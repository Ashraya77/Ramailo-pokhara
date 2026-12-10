import Link from "next/link";
import { Play } from "lucide-react";

import { formatPublicDate, formatPublicDateShort } from "@/app/lib/public-date";
import { ArticleImage } from "./article-image";
import type { PublicArticleSummary } from "./homepage-news";
import { parseYouTubeVideoId } from "./youtube-embed";

type CardStory = Pick<PublicArticleSummary, "title" | "slug"> &
  Partial<Pick<PublicArticleSummary, "excerpt" | "featuredImage" | "featuredImageAlt" | "youtubeUrl">> & {
    category?: PublicArticleSummary["category"] | null;
    publishedAt?: Date | string | null;
    videoDuration?: string | null;
  };

type Variant = "featured" | "standard" | "horizontal" | "text" | "multimedia";

function CardMetadata({ article, showTime }: { article: CardStory; showTime: boolean }) {
  const category = article.category;
  const date = article.publishedAt ? new Date(article.publishedAt) : null;
  const validDate = date && Number.isFinite(date.getTime()) ? date : null;
  if (!category?.name && !validDate) return null;

  return (
    <div className="mt-1 flex flex-wrap items-baseline gap-x-3 text-news-metadata text-muted-foreground">
      {category?.name && (category.slug
        ? <Link className="relative z-10 inline-flex min-h-6 items-center font-semibold text-primary hover:underline"
            href={`/category/${encodeURIComponent(category.slug)}`}>{category.name}</Link>
        : <span>{category.name}</span>)}
      {validDate && <time dateTime={validDate.toISOString()}>{showTime ? formatPublicDate(validDate) : formatPublicDateShort(validDate)}</time>}
    </div>
  );
}

const headlines: Record<Variant, string> = {
  featured: "text-news-featured",
  standard: "text-news-card",
  multimedia: "text-news-card",
  horizontal: "text-news-compact",
  text: "text-news-compact",
};

export function ArticleCard({ article, variant = "standard", sizes, showTime = false }: {
  article: CardStory;
  variant?: Variant;
  sizes?: string;
  showTime?: boolean;
}) {
  const video = variant === "multimedia" ||
    (variant === "standard" && !!article.youtubeUrl && !!parseYouTubeVideoId(article.youtubeUrl));
  const horizontal = variant === "horizontal" && !!article.featuredImage?.trim();
  const imageSizes = horizontal ? "(min-width: 640px) 112px, 80px" :
    sizes ?? (variant === "featured" ? "(min-width: 1344px) 760px, (min-width: 1024px) 58vw, 100vw" :
      "(min-width: 1344px) 410px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw");

  return (
    <article data-card={video ? "multimedia" : variant}
      className={`relative min-w-0 [overflow-wrap:anywhere] ${horizontal ? "grid grid-cols-[minmax(0,1fr)_5rem] items-start gap-3 sm:grid-cols-[minmax(0,1fr)_7rem]" : ""} ${horizontal || variant === "text" ? "border-b border-border pb-4 last:border-b-0" : ""}`}>
      {variant !== "text" && article.featuredImage?.trim() && (
        <div className={horizontal ? "relative col-start-2 row-start-1" : "relative mb-3"}>
          <ArticleImage src={article.featuredImage} alt={article.featuredImageAlt}
            sizes={imageSizes} className={horizontal ? "aspect-[4/3]" : "aspect-video"} />
          {video && (
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 bg-primary px-2 py-1 text-news-metadata text-primary-foreground">
              <Play aria-hidden="true" size={14} fill="currentColor" />
              {article.videoDuration}
            </span>
          )}
        </div>
      )}
      <div className={horizontal ? "col-start-1 row-start-1 min-w-0" : "min-w-0"}>
        <h3 className={`font-heading font-bold text-foreground ${headlines[variant]}`}>
          <Link href={`/articles/${encodeURIComponent(article.slug)}`}
            className="after:absolute after:inset-0 after:min-h-11 transition-colors duration-150 hover:text-primary focus-visible:text-primary motion-reduce:transition-none">
            {video && <span className="sr-only">भिडियो: </span>}{article.title}
          </Link>
        </h3>
        <CardMetadata article={article} showTime={showTime} />
        {variant === "featured" && article.excerpt?.trim() &&
          <p className="mt-2 line-clamp-3 text-base leading-relaxed text-foreground">{article.excerpt}</p>}
      </div>
    </article>
  );
}
