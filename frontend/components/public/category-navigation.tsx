"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type PublicCategory = { name: string; slug: string; color: string | null };
export type NavigationLink = { label: string; href: string };

export function isCurrentLink(pathname: string, href: string) {
  return (pathname.replace(/\/$/, "") || "/") === href;
}

export function CategoryNavigation({ links }: { links: readonly NavigationLink[] }) {
  const pathname = usePathname();
  const row = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(links.length);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const list = row.current!;
    const measure = () => {
      const widths = Array.from(list.children, el => el.getBoundingClientRect().width);
      const total = widths.reduce((sum, width) => sum + width, 0);
      let remaining = list.parentElement!.clientWidth;
      if (total > remaining) remaining -= more.current!.offsetWidth;
      const firstHidden = widths.findIndex(width => (remaining -= width) < -0.1);
      setVisible(firstHidden < 0 ? links.length : firstHidden);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(list.parentElement!);
    Array.from(list.children).forEach(el => observer.observe(el));
    measure();
    return () => observer.disconnect();
  }, [links]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const link = (item: NavigationLink, className: string) => (
    <Link key={item.href} href={item.href} aria-current={isCurrentLink(pathname, item.href) ? "page" : undefined}
      onClick={() => setOpen(false)} className={`masthead-link ${className}`}>{item.label}</Link>
  );

  return (
    <nav aria-label="समाचारका विषय" className="border-y border-border">
      <div className="public-container relative flex">
        <div ref={row} className="flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] md:overflow-hidden">
          {links.map((item, index) => link(item, index >= visible ? "md:invisible" : ""))}
        </div>
        <div ref={menu} className={`hidden md:block ${visible === links.length ? "invisible absolute right-0" : "relative"}`}
          onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
          onKeyDown={e => { if (e.key === "Escape") { setOpen(false); more.current?.focus(); } }}>
          <button ref={more} aria-expanded={open} onClick={() => setOpen(!open)}
            className="masthead-link gap-1" data-active={links.slice(visible).some(item => isCurrentLink(pathname, item.href))}>
            थप <ChevronDown size={16} />
          </button>
          {open && visible < links.length && <div className="absolute right-0 top-full max-h-[60dvh] min-w-44 overflow-auto border border-border bg-surface">
            {links.slice(visible).map(item => link(item, "w-full"))}
          </div>}
        </div>
      </div>
    </nav>
  );
}
