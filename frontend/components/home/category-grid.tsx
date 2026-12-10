import { ArticleCard, type PublicArticleSummary } from "@/components/public/homepage-news";

export function CategoryGrid({
  articles,
}: {
  articles: readonly PublicArticleSummary[];
}) {
  if (articles.length === 0) return null;

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {articles.slice(0, 4).map((article) => (
        <ArticleCard key={article.id} article={article} sizes="(min-width: 1344px) 302px, (min-width: 1280px) 24vw, (min-width: 640px) 48vw, 100vw" />
      ))}
    </div>
  );
}
