"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Search,
  Bell,
  Menu,
  ChevronDown,
  Bot,
  Megaphone,
  PhoneCall,
  Headphones,
  CreditCard
} from "@/components/ui/icons";
import { SessionNavBar } from "@/components/ui/sidebar";
import HeaderBalanceBadge from "@/components/HeaderBalanceBadge";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(true);

  return (
    <div className="min-h-screen flex bg-white text-black font-sans selection:bg-block-lime selection:text-black">
      {/* Animated Collapsible Sidebar & Mobile Drawer */}
      <SessionNavBar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} isPinned={isPinned} setIsPinned={setIsPinned} />

      {/* Main Content Area */}
      <div className={cn("flex-1 flex flex-col min-w-0 pl-0 transition-all duration-200", isPinned ? "md:pl-[260px]" : "md:pl-16")}>
        {/* Top Header Bar */}
        <header className="h-[60px] border-b border-black/[0.08] px-4 sm:px-6 flex items-center justify-between bg-white/95 backdrop-blur-md sticky top-0 z-30 gap-4">
          <div className="flex items-center gap-2.5 flex-1 max-w-md">
            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-[10px] border border-black/[0.08] bg-white hover:bg-[#f8f9fa] text-neutral-700 shrink-0 transition-colors"
              aria-label="Open mobile menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Command Search Input */}
            <div className="relative w-full hidden sm:block group">
              <Search className="w-3.5 h-3.5 text-neutral-400 group-focus-within:text-black absolute left-3 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
              <input
                type="text"
                placeholder="Search assistants, campaigns, calls..."
                className="w-full h-9 pl-9 pr-14 text-[13px] bg-[#f8f9fa] hover:bg-neutral-100/80 focus:bg-white border border-black/[0.08] hover:border-black/15 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-black/[0.05] focus:border-black/30 transition-colors font-normal text-neutral-900 placeholder:text-neutral-400"
              />
              <kbd className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[5px] bg-white border border-black/[0.08] text-[10px] font-mono font-medium text-neutral-500">
                <span>⌘</span>
                <span>K</span>
              </kbd>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Live AI Calling Balance */}
            <HeaderBalanceBadge />

            <span className="hidden sm:block h-4 w-px bg-black/[0.08] mx-0.5" aria-hidden="true" />

            {/* Notifications Button */}
            <button
              type="button"
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-white hover:bg-[#f8f9fa] text-neutral-600 hover:text-black border border-black/[0.08] hover:border-black/15 transition-colors relative"
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#1aae39] ring-2 ring-white absolute top-2 right-2" />
            </button>

            {/* Quick Action Create Dropdown Menu */}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-black px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 active:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-black/15"
                >
                  <Plus className="h-3.5 w-3.5 text-white" />
                  <span>Create</span>
                  <ChevronDown className="h-3.5 w-3.5 text-white/60 ml-0.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-52 rounded-[10px] bg-white border border-black/[0.08] p-1 text-neutral-900 shadow-[0_10px_35px_rgba(0,0,0,0.08)]"
              >
                <DropdownMenuItem asChild className="flex items-center gap-2.5 cursor-pointer rounded-[7px] text-[13px] font-medium px-2.5 py-2 text-neutral-800 focus:bg-[#f8f9fa] focus:text-black">
                  <Link href="/dashboard/assistants/create">
                    <Bot className="h-4 w-4 text-neutral-500" /> New Voice Agent
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild className="flex items-center gap-2.5 cursor-pointer rounded-[7px] text-[13px] font-medium px-2.5 py-2 text-neutral-800 focus:bg-[#f8f9fa] focus:text-black">
                  <Link href="/dashboard/campaigns">
                    <Megaphone className="h-4 w-4 text-neutral-500" /> New Campaign
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild className="flex items-center gap-2.5 cursor-pointer rounded-[7px] text-[13px] font-medium px-2.5 py-2 text-neutral-800 focus:bg-[#f8f9fa] focus:text-black">
                  <Link href="/dashboard/phone-numbers">
                    <PhoneCall className="h-4 w-4 text-neutral-500" /> Get Phone Number
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="bg-black/[0.06] my-1" />

                <DropdownMenuItem asChild className="flex items-center gap-2.5 cursor-pointer rounded-[7px] text-[13px] font-medium px-2.5 py-2 text-neutral-800 focus:bg-[#f8f9fa] focus:text-black">
                  <Link href="/dashboard/calls">
                    <Headphones className="h-4 w-4 text-neutral-500" /> Review Call Logs
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild className="flex items-center gap-2.5 cursor-pointer rounded-[7px] text-[13px] font-medium px-2.5 py-2 text-neutral-800 focus:bg-[#f8f9fa] focus:text-black">
                  <Link href="/dashboard/billing">
                    <CreditCard className="h-4 w-4 text-neutral-500" /> Add AI Credits
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto w-full">
          <div className="max-w-[1480px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
