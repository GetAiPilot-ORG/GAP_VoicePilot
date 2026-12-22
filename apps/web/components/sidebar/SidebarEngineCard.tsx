"use client";

import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/icons";

export interface SidebarEngineCardProps {
  isCollapsed?: boolean;
  planName?: string;
  balanceMinutes?: number;
  onClick?: () => void;
}

export function SidebarEngineCard({ isCollapsed = false, planName, balanceMinutes, onClick }: SidebarEngineCardProps) {
  if (isCollapsed) return null;
  const label = planName ? `${planName} plan` : "Plan & usage";
  return (
    <Link href="/dashboard/billing" onClick={onClick} className="mx-4 mb-4 block rounded-lg border border-neutral-200 bg-white p-3.5 transition-colors hover:border-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-700" aria-label="View plan, calling minutes and billing">
      <div className="flex items-center justify-between gap-2 text-xs text-neutral-600">
        <span className="truncate font-medium text-neutral-900">{label}</span>
        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-xl font-semibold tabular-nums tracking-tight text-neutral-950">{balanceMinutes === undefined ? "—" : balanceMinutes.toLocaleString()}</span>
        <span className="text-xs text-neutral-500">calling minutes</span>
      </div>
    </Link>
  );
}

export default SidebarEngineCard;
