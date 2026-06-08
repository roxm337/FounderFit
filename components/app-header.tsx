"use client";

import { Command, Search } from "lucide-react";
import { usePathname } from "next/navigation";

const routeTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/ideas": "Idea library",
  "/sources": "Source engine",
  "/profile": "Founder profile",
};

export function AppHeader() {
  const pathname = usePathname();
  const title = routeTitles[pathname] ?? "FounderFit";

  return (
    <header className="app-header">
      <div>
        <p className="header-kicker">Private workspace</p>
        <h1>{title}</h1>
      </div>

      <button className="search-trigger" type="button" disabled>
        <Search aria-hidden="true" size={16} />
        <span>Search ideas</span>
        <kbd>
          <Command aria-hidden="true" size={12} /> K
        </kbd>
      </button>
    </header>
  );
}
