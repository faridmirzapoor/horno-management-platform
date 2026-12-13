"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/shared/lib/cn";

interface Props {
  projectId: number;
}

const TABS = [
  { key: "overview", label: "نمای کلی", href: (id: number) => `/dashboard/projects/${id}` },
  {
    key: "contents",
    label: "کانتنت‌ها",
    href: (id: number) => `/dashboard/projects/${id}/contents`,
  },
  { key: "board", label: "کانبان", href: (id: number) => `/dashboard/projects/${id}/board` },
  {
    key: "members",
    label: "اعضا",
    href: (id: number) => `/dashboard/projects/${id}/members`,
  },
] as const;

export function ProjectTabs({ projectId }: Props) {
  const pathname = usePathname();
  const base = `/dashboard/projects/${projectId}`;

  const isActive = (href: string) => {
    if (href === base) return pathname === base;
    return pathname.startsWith(href);
  };

  return (
    <nav className="flex gap-1 overflow-x-auto border-b">
      {TABS.map((t) => {
        const href = t.href(projectId);
        const active = isActive(href);
        return (
          <Link
            key={t.key}
            href={href}
            className={cn(
              "shrink-0 border-b-2 px-3 py-2 text-sm transition-colors",
              active
                ? "border-primary font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}