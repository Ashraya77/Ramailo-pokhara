import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ui } from "@/app/lib/ui-text";
import type { PublicCategory } from "@/components/public/category-navigation";

export function CategorySectionHeading({
  category,
}: {
  category: PublicCategory;
}) {
  return (
    <div className="editorial-section-heading">
      <h2 className="editorial-section-title">{category.name}</h2>
      <Link
        className="editorial-more-link"
        href={`/category/${encodeURIComponent(category.slug)}`}
      >
        {ui.articleViewAll}
      </Link>
    </div>
  );
}

export function EditorialSectionHeading({ category }: { category: PublicCategory }) {
  return (
    <header className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-2 md:mb-5">
      <h2 id={`section-${category.slug}`}
        className="min-w-0 border-l-[3px] border-accent pl-3 font-heading text-news-section font-bold text-primary [overflow-wrap:anywhere]">
        {category.name}
      </h2>
      <Link href={`/category/${encodeURIComponent(category.slug)}`}
        aria-label={`${category.name} — ${ui.articleViewAll}`}
        className="inline-flex min-h-11 shrink-0 items-center gap-2 text-base font-semibold text-primary hover:underline">
        {ui.articleViewAll}<ArrowRight size={15} aria-hidden="true" />
      </Link>
    </header>
  );
}
