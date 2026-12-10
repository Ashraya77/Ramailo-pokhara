import Link from "next/link";

import { ui } from "@/app/lib/ui-text";
import { ArticleCard } from "./article-card";
import { PopularNewsList, SectionHeading, type PublicArticleSummary } from "./homepage-news";
import { SidebarTabs } from "./sidebar-tabs";

type FeedProps = { latest: readonly PublicArticleSummary[]; popular: readonly PublicArticleSummary[] };

export function LatestNewsSidebar({ latest, popular }: FeedProps) {
  if (!latest.length && !popular.length) return null;

  const latestFeed = (
    <>
      <ul className="divide-y divide-border">
        {latest.map(article => (
          <li key={article.id} className="py-3">
            <ArticleCard article={article} variant="text" showTime />
          </li>
        ))}
      </ul>
      <Link href="/news" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
        {ui.articleViewLatest}
      </Link>
    </>
  );
  const popularFeed = <PopularNewsList articles={popular} />;

  return (
    <aside aria-label={ui.articleContinueNav} className="news-sidebar min-w-0 border-t border-border pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
      {latest.length && popular.length ? (
        <SidebarTabs latest={latestFeed} popular={popularFeed} />
      ) : (
        <>
          <SectionHeading title={latest.length ? ui.articleLatest : ui.articleMostRead} />
          {latest.length ? latestFeed : popularFeed}
        </>
      )}
    </aside>
  );
}
