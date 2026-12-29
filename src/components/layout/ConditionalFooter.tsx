"use client";

import { usePathname } from "next/navigation";
import type { SiteRevision } from "@/types/domain";
import { SiteFooter } from "./SiteFooter";

export function ConditionalFooter({ revision }: { revision: SiteRevision }) {
  const pathname = usePathname();
  // Only hide the footer on the homepage when HOME_06 (or admin toggle) explicitly hides it
  if (!revision.themeTokens.showFooter && pathname === "/") {
    return null;
  }
  return <SiteFooter revision={revision} />;
}
