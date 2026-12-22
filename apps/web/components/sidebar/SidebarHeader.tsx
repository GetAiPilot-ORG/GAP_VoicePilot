"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "@/components/ui/icons";

export interface SidebarHeaderProps {
  isCollapsed?: boolean;
  isPinned?: boolean;
  setIsPinned?: (pinned: boolean) => void;
  onMobileClose?: () => void;
}

export function SidebarHeader({
  isCollapsed = false,
  isPinned = true,
  setIsPinned,
  onMobileClose,
}: SidebarHeaderProps) {
  return (
    <div className="flex h-[76px] w-full shrink-0 items-center justify-between px-4">
      <Link
        href="/"
        onClick={onMobileClose}
        className="flex flex-1 min-w-0 items-center gap-2.5 rounded-md p-1.5 transition-colors hover:bg-neutral-100"
        title="Go to Home Page"
      >
        <Image
          src="/logo.png"
          alt="GAP VoicePilot Logo"
          width={36}
          height={36}
          className="h-8 w-8 shrink-0 object-contain"
          priority
        />
        {!isCollapsed && (
          <div className="flex flex-1 items-center justify-between overflow-hidden">
            <div className="flex flex-col justify-center leading-tight text-left truncate">
              <span className="font-bold text-sm tracking-tight text-neutral-900 truncate">
                GAP
              </span>
              <span className="text-xs font-normal text-neutral-500 truncate">
                VoicePilot
              </span>
            </div>
          </div>
        )}
      </Link>

      {!isCollapsed && setIsPinned && (
        <button
          type="button"
          onClick={() => setIsPinned(!isPinned)}
          className="ml-1 rounded-md p-1.5 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-700 transition-colors shrink-0"
          aria-label={isPinned ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={isPinned}
          title={isPinned ? "Collapse Sidebar" : "Keep Sidebar Open"}
        >
          {isPinned ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
        </button>
      )}
    </div>
  );
}

export default SidebarHeader;
