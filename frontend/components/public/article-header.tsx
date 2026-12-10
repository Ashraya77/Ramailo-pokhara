import Link from "next/link";

import { ui } from "@/app/lib/ui-text";
import type { PublicArticle } from "@/app/lib/services/laravel-public";
import { ArticleMeta } from "./article-meta";

type HeaderArticle = Pick<PublicArticle, "title" | "excerpt" | "category" | "isBreaking" | "author" | "updatedAt" | "views"> & { publishedAt: Date };

export function ArticleHeader({ article }: { article: HeaderArticle }) {
  return (
    <header className="min-w-0 [overflow-wrap:anywhere]">
      <nav aria-label="ब्रेडक्रम्ब" className="mb-2 flex flex-wrap items-center gap-x-2 text-sm">
        <Link href="/" className="inline-flex min-h-11 items-center text-muted-foreground hover:underline">{ui.navHome}</Link>
        <span aria-hidden="true" className="text-muted-foreground">/</span>
        <Link href={`/category/${encodeURIComponent(article.category.slug)}`}
          className="inline-flex min-h-11 items-center font-semibold text-accent hover:underline">{article.category.name}</Link>
        {article.isBreaking && <span className="border-l border-border pl-2 text-accent">{ui.articleBreaking}</span>}
      </nav>
      <h1 className="font-heading text-news-article leading-[1.35] font-bold">{article.title}</h1>
      {article.excerpt?.trim() && <p className="mt-3 text-lg leading-relaxed text-foreground md:text-xl">{article.excerpt}</p>}
      <ArticleMeta authorName={article.author?.name} publishedAt={article.publishedAt} updatedAt={article.updatedAt} views={article.views} />
    </header>
  );
}
