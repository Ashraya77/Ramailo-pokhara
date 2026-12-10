import "server-only";

import { cache } from "react";

import {
  getPublicArticleBySlug,
  listLatestPublicArticles,
  listPublicArticles,
  listRelatedPublicArticles,
} from "@/app/lib/services/laravel-public";

export const getArticlePageData = cache(getPublicArticleBySlug);

export const getRelatedArticlePageData = cache(
  async (articleId: string, categoryId: string) =>
    listRelatedPublicArticles(articleId, categoryId, 6),
);

export const getLatestArticleSidebarData = cache(
  async (articleId: string) => listLatestPublicArticles(articleId, 16),
);

export const getMostReadSidebarData = cache(async () => {
  const result = await listPublicArticles({ limit: 16, sort: "views", order: "desc" });
  return result.articles.filter(story => story.views > 0);
});
