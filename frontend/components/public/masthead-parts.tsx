import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { ui } from "@/app/lib/ui-text";
import { socialItems } from "./social-items";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" aria-label={ui.navHome} className="inline-flex min-h-11 items-center justify-center gap-2 text-primary">
      <Image src="/logo.jpeg" alt="" width={720} height={540} sizes={compact ? "64px" : "96px"}
        className={compact ? "h-11 w-auto" : "h-16 w-auto lg:h-20"} />
      <span className={compact ? "whitespace-nowrap text-lg font-bold" : "whitespace-nowrap text-4xl lg:text-5xl font-bold"}>
        रमाइलो पोखरा<span lang="en" className="text-[.52em]">.com</span>
      </span>
    </Link>
  );
}

export function HeaderSearch() {
  return (
    <form role="search" action="/search/" className="flex min-w-0 items-center border-b border-primary">
      <input name="q" type="search" aria-label={ui.searchLabel} placeholder={ui.searchPlaceholder}
        className="h-11 w-full min-w-0 bg-transparent px-1 text-base" />
      <button aria-label={ui.searchSubmit} className="grid size-11 shrink-0 place-items-center"><Search size={18} /></button>
    </form>
  );
}

export function SocialLinks({ compact = false }: { compact?: boolean }) {
  return <div className="flex items-center">{socialItems.map(({href, label, icon: Icon}) => (
    <Link key={label} href={href} aria-label={label} className={`grid place-items-center hover:opacity-75 ${compact ? "size-8" : "size-11"}`}>
      <Icon aria-hidden="true" width="16" height="16" />
    </Link>
  ))}</div>;
}
