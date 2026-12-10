"use client";

import { Tabs } from "@base-ui/react/tabs";
import type { ReactNode } from "react";
import { ui } from "@/app/lib/ui-text";

const tabStyle = "min-h-11 border-b-2 border-transparent px-2 font-heading text-lg font-semibold text-muted-foreground data-active:border-accent data-active:text-primary";

export function SidebarTabs({ latest, popular }: { latest: ReactNode; popular: ReactNode }) {
  return (
    <Tabs.Root defaultValue="latest">
      <Tabs.List aria-label={ui.articleContinueNav} activateOnFocus className="flex gap-2 border-b border-border">
        <Tabs.Tab value="latest" className={tabStyle}>{ui.articleLatest}</Tabs.Tab>
        <Tabs.Tab value="popular" className={tabStyle}>{ui.articleMostRead}</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="latest">{latest}</Tabs.Panel>
      <Tabs.Panel value="popular">{popular}</Tabs.Panel>
    </Tabs.Root>
  );
}
