import { sanitizeArticleHtml } from "@/app/lib/sanitize-article-html";

type ArticleContentProps = {
  html: string;
};

export function ArticleContent({ html }: ArticleContentProps) {
  const sanitizedHtml = sanitizeArticleHtml(html);

  return (
    <div
      id="article-body" className="article-prose reading-copy"
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
}
