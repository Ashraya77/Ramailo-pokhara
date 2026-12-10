import Link from "next/link";
import { Search } from "lucide-react";
import { formatPublicDateShort } from "@/app/lib/public-date";
import { ui } from "@/app/lib/ui-text";
import { siteConfig } from "@/app/lib/site-config";
import { CategoryNavigation, type PublicCategory } from "./category-navigation";
import { MobileNavigation } from "./mobile-navigation";
import { Brand, HeaderSearch, SocialLinks } from "./masthead-parts";

export function SiteHeader({ categories }: { categories: readonly PublicCategory[] }) {
  const categoryLinks = categories.map(({ slug, name }) => ({
    href: `/category/${encodeURIComponent(slug)}`, label: name,
  }));

  return (
    <>
      <header className="hidden bg-background md:block">
        <div className="bg-primary text-primary-foreground">
          <div className="public-container flex h-8 items-center justify-between text-news-metadata">
            <span>{formatPublicDateShort(new Date())}</span>
            <SocialLinks compact />
          </div>
        </div>
        <div className="public-container grid h-24 grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div className="col-start-2"><Brand /></div>
          <div className="w-full max-w-48 justify-self-end"><HeaderSearch /></div>
        </div>
      </header>
      <div data-public-navigation className="sticky top-0 z-40 bg-background">
        <div className="public-container grid h-[60px] grid-cols-[1fr_auto_1fr] items-center md:hidden">
          <MobileNavigation links={[...siteConfig.navigation, ...categoryLinks]} />
          <Brand compact />
          <Link href="/search" aria-label={ui.searchLabel} className="grid size-11 place-items-center justify-self-end"><Search size={21} /></Link>
        </div>
        <CategoryNavigation links={[siteConfig.navigation[0], ...categoryLinks]} />
      </div>
    </>
  );
}
