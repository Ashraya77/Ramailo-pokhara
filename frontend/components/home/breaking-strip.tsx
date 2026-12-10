"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { ui } from "@/app/lib/ui-text";

type Headline = { slug: string; title: string };

export function BreakingStrip({ articles, breaking }: {
  articles: readonly Headline[];
  breaking: boolean;
}) {
  const [selected, setSelected] = useState(0);
  if (!articles.length) return null;

  const index = selected % articles.length;
  const article = articles[index];
  const label = breaking ? ui.articleBreaking : ui.articleLatestUpdates;
  const control = "grid size-11 place-items-center text-primary hover:bg-surface focus-visible:-outline-offset-2";

  function move(step: number) {
    setSelected(current => (current + articles.length + step) % articles.length);
  }

  return (
    <section aria-label={label} className="border-b border-border bg-background">
      <div className="public-container flex h-[47px] items-center gap-2 sm:gap-4">
        <h2 className={`inline-flex shrink-0 items-center gap-1.5 px-2 py-1 text-sm font-semibold sm:px-3 ${breaking ? "bg-accent text-accent-foreground" : "border-l-2 border-primary text-primary"}`}>
          {breaking && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
          {label}
        </h2>
        <div aria-live="polite" aria-atomic="true" className="min-w-0 flex-1">
          <div key={article.slug} className="overflow-x-auto overscroll-x-contain [scrollbar-width:none]">
            <Link href={`/articles/${encodeURIComponent(article.slug)}`} title={article.title}
              className="inline-flex min-h-11 w-max items-center whitespace-nowrap px-1 text-base font-semibold hover:text-primary hover:underline focus-visible:-outline-offset-2 sm:text-lg">
              {article.title}
            </Link>
          </div>
        </div>
        {articles.length > 1 && (
          <div className="flex shrink-0 border-l border-border">
            <button type="button" aria-label={ui.paginationPrevious} onClick={() => move(-1)} className={control}><ChevronLeft size={17} /></button>
            <button type="button" aria-label={ui.paginationNext} onClick={() => move(1)} className={control}><ChevronRight size={17} /></button>
          </div>
        )}
      </div>
    </section>
  );
}
