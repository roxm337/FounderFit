"use client";

import {
  Gauge,
  Lightbulb,
  RadioTower,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

type NavigationItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const navigation: NavigationItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/ideas", label: "Ideas", icon: Lightbulb },
  { href: "/sources", label: "Sources", icon: RadioTower },
  { href: "/profile", label: "Founder profile", icon: UserRound },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="brand-lockup">
        <div className="brand-mark" aria-hidden="true">
          FF
        </div>
        <div>
          <p className="brand-name">FounderFit</p>
          <p className="brand-caption">Idea intelligence</p>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Primary navigation">
        <p className="nav-eyebrow">Workspace</p>
        {navigation.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              className={cn("nav-link", active && "nav-link-active")}
              href={item.href}
              key={item.href}
            >
              <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
              <span>{item.label}</span>
              {active ? (
                <span className="nav-active-dot" aria-hidden="true" />
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-status">
        <div className="status-orbit" aria-hidden="true">
          <span />
        </div>
        <div>
          <p>Local workspace</p>
          <span>SQLite connected</span>
        </div>
      </div>
    </aside>
  );
}
