"use client";

import Link from "next/link";
import { AppIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export interface SidebarNavItemProps {
  name: string;
  href: string;
  icon: AppIcon;
  isActive: boolean;
  isCollapsed?: boolean;
  badge?: string;
  badgeVariant?: "live" | "new" | "default";
  onClick?: () => void;
}

export function SidebarNavItem({ name, href, icon: Icon, isActive, isCollapsed = false, badge, onClick }: SidebarNavItemProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      aria-label={isCollapsed ? name : undefined}
      title={name}
      className={cn(
        "group flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-[13px] leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-700 focus-visible:ring-offset-2",
        isCollapsed && "justify-center px-0",
        isActive ? "bg-white font-semibold text-neutral-950 shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06]" : "font-normal text-neutral-600 hover:bg-black/[0.04] hover:text-neutral-950"
      )}
    >
      <Icon aria-hidden="true" strokeWidth={1.7} className={cn("h-[18px] w-[18px] shrink-0", isActive ? "text-neutral-950" : "text-neutral-500")} />
      {!isCollapsed && <span className="min-w-0 flex-1">{name}</span>}
      {!isCollapsed && badge && badge !== "LIVE" && <span className="text-[10px] font-medium text-neutral-500">{badge}</span>}
    </Link>
  );
}

export default SidebarNavItem;
