import { ArticleCard, SectionHeading, type PublicArticleSummary } from "@/components/public/homepage-news";

type RelatedNewsSectionProps = {
  articles: readonly PublicArticleSummary[];
};

export function RelatedNewsSection({
  articles,
}: RelatedNewsSectionProps) {
  if (articles.length === 0) {
    return null;
  }

  return (
    <section className="related-reading border-t border-border">
      <div className="public-container py-10 sm:py-12 lg:py-14">
        <div className="mx-auto max-w-6xl">
          <SectionHeading title="सम्बन्धित समाचार" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} sizes="(max-width: 767px) 88px, (max-width: 1023px) 46vw, (max-width: 1279px) 30vw, 368px" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
