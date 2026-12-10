import {
  CategoryFeaturedList,
} from "@/components/home/category-featured-list";
import { CategoryGrid } from "@/components/home/category-grid";
import { CategoryHeadlineLayout } from "@/components/home/category-headline-layout";
import { CategoryHeroGrid } from "@/components/home/category-hero-grid";
import { ArticleCard } from "@/components/public/article-card";
import {
  EditorialSectionHeading, CategorySectionHeading,
} from "@/components/home/category-layout-shared";
import { CategoryHorizontalList } from "@/components/home/category-horizontal-list";
import { CategoryMagazineLayout } from "@/components/home/category-magazine-layout";
import type { PublicCategory } from "@/components/public/category-navigation";
import type { PublicArticleSummary } from "@/components/public/homepage-news";

type HomepageCategoryLayout =
  | "featured-list"
  | "grid"
  | "hero-grid"
  | "horizontal"
  | "headline"
  | "magazine";

const layoutSequence: readonly HomepageCategoryLayout[] = [
  "magazine",
  "featured-list",
  "hero-grid",
  "grid",
  "headline",
  "horizontal",
];

function resolveLayout(index: number, articleCount: number): HomepageCategoryLayout {
  if (articleCount <= 2) return "horizontal";
  if (articleCount === 3) return index % 2 === 0 ? "headline" : "grid";
  return layoutSequence[index % layoutSequence.length];
}

function ExistingMultimediaSection({
  category,
  articles,
  index,
}: {
  category: PublicCategory;
  articles: readonly PublicArticleSummary[];
  index: number;
}) {
  if (articles.length === 0) return null;

  const layout = resolveLayout(index, articles.length);

  return (
    <section>
      <CategorySectionHeading category={category} />
      {layout === "featured-list" ? <CategoryFeaturedList articles={articles} /> : null}
      {layout === "grid" ? <CategoryGrid articles={articles} /> : null}
      {layout === "hero-grid" ? <CategoryHeroGrid articles={articles} /> : null}
      {layout === "horizontal" ? <CategoryHorizontalList articles={articles} /> : null}
      {layout === "headline" ? <CategoryHeadlineLayout articles={articles} /> : null}
      {layout === "magazine" ? <CategoryMagazineLayout articles={articles} /> : null}
    </section>
  );
}

type Composition = "local" | "headlines" | "business" | "photo" | "society";

const categoryCompositions: Readonly<Record<string, Composition>> = {
  "mukhya-prishtha": "local",
  "artha-vyavasaaya": "business",
  aavaaja: "headlines",
  khelakuda: "photo",
  svaasthya: "society",
  manoranyjana: "photo",
};

const fallbackCompositions = ["local", "headlines", "business", "photo"] as const;

type SectionProps = {
  category: PublicCategory;
  articles: readonly PublicArticleSummary[];
  index: number;
};

export function CategorySection(props: SectionProps) {
  const { category, articles, index } = props;
  if (!articles.length) return null;
  if (category.slug === "maltimidiyaa") return <ExistingMultimediaSection {...props} />;

  const composition = categoryCompositions[category.slug] ??
    fallbackCompositions[index % fallbackCompositions.length];
  return (
    <section aria-labelledby={`section-${category.slug}`} className="category-edition">
      <EditorialSectionHeading category={category} />
      <CategoryStories articles={articles} composition={composition} />
    </section>
  );
}

function CategoryStories({ articles, composition }: {
  articles: readonly PublicArticleSummary[];
  composition: Composition;
}) {
  const [lead, ...rest] = articles;
  if (!rest.length) {
    return <div className={lead.featuredImage ? "category-solo" : ""}>
      <ArticleCard article={lead} variant="featured" sizes="(min-width: 1504px) 612px, (min-width: 768px) 42vw, 100vw" />
    </div>;
  }
  if (articles.length <= 3) {
    return (
      <div className={`category-collection grid items-start gap-6 ${articles.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
        {articles.map(story => <ArticleCard key={story.id} article={story}
          sizes={articles.length === 2 ? "(min-width: 1504px) 708px, (min-width: 768px) 48vw, 100vw" : "(min-width: 1504px) 464px, (min-width: 768px) 31vw, 100vw"} />)}
      </div>
    );
  }

  return (
    <div className={`grid items-start gap-5 md:gap-7 ${composition === "headlines"
      ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]"
      : "md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"}`}>
      <ArticleCard article={lead} variant="featured"
        sizes={composition === "headlines"
          ? "(min-width: 1344px) 545px, (min-width: 768px) 42vw, 100vw"
          : "(min-width: 1344px) 720px, (min-width: 768px) 56vw, 100vw"} />
      <div className="grid content-start gap-4 border-t border-border pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
        {rest.map(story => <ArticleCard key={story.id} article={story}
          variant={composition === "headlines" ? "text" : "horizontal"} />)}
      </div>
    </div>
  );
}
