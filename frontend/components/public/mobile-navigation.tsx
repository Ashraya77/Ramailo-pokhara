"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ui } from "@/app/lib/ui-text";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Brand, HeaderSearch, SocialLinks } from "./masthead-parts";
import { isCurrentLink, type NavigationLink } from "./category-navigation";

export function MobileNavigation({ links }: { links: readonly NavigationLink[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const desktop = matchMedia("(min-width: 48rem)");
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger aria-label={ui.navOpen} className="grid size-11 place-items-center"><Menu /></SheetTrigger>
      <SheetContent side="left" showCloseButton={false} aria-describedby={undefined}
        className="public-shell gap-0 overflow-y-auto overscroll-contain p-0 shadow-none data-[side=left]:w-[min(90vw,24rem)] motion-reduce:transition-none"
        onClick={event => { if ((event.target as Element).closest("a")) setOpen(false); }}>
        <SheetTitle className="sr-only">{ui.navMobile}</SheetTitle>
        <div className="flex items-center justify-between border-b border-border p-3">
          <Brand compact /><SheetClose aria-label="मेनु बन्द गर्नुहोस्" className="grid size-11 place-items-center"><X /></SheetClose>
        </div>
        <div className="px-5 py-4"><HeaderSearch /></div>
        <nav aria-label={ui.navMobile} className="px-5">
          {links.map(item => <Link key={item.href} href={item.href}
            aria-current={isCurrentLink(pathname, item.href) ? "page" : undefined}
            className="flex min-h-11 items-center border-b border-border py-2 text-xl font-semibold aria-[current=page]:text-accent">{item.label}</Link>)}
        </nav>
        <div className="mt-auto px-4 py-3"><SocialLinks /></div>
      </SheetContent>
    </Sheet>
  );
}
