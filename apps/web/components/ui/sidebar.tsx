"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

import {
  AppIcon,
  LayoutDashboard,
  PanelLeftOpen,
  Bot,
  GitBranch,
  Share2,
  Users,
  Megaphone,
  PhoneCall,
  Phone,
  Headphones,
  FileText,
  TrendingUp,
  BarChart3,
  CreditCard,
  Webhook,
  ShieldCheck,
  Shield,
  Lock,
  X,
  MessageSquare,
  Settings,
  HelpCircle,
} from "@/components/ui/icons";

import SidebarNavItem from "@/components/sidebar/SidebarNavItem";
import SidebarHeader from "@/components/sidebar/SidebarHeader";
import SidebarUserProfileTile, { UserProfileData } from "@/components/sidebar/SidebarUserProfileTile";
import SidebarEngineCard from "@/components/sidebar/SidebarEngineCard";
import { ALL_SIDEBAR_MODULES, SidebarPermissionsConfig } from "@/lib/sidebarPermissions";

const ICON_MAP: Record<string, AppIcon> = {
  LayoutDashboard,
  Bot,
  Share2,
  GitBranch,
  Users,
  Megaphone,
  MessageSquare,
  PhoneCall,
  Phone,
  Headphones,
  FileText,
  TrendingUp,
  BarChart3,
  CreditCard,
  Webhook,
  Settings,
  ShieldCheck,
  Shield,
  Lock,
};

export interface SessionNavBarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
  isPinned?: boolean;
  setIsPinned?: (pinned: boolean) => void;
}

export function SessionNavBar({
  mobileOpen = false,
  setMobileOpen,
  isPinned = true,
  setIsPinned,
}: SessionNavBarProps) {
  const isCollapsed = !isPinned;
  const drawerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!mobileOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("button, a")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || (event.target instanceof Element && event.target.closest('[role="menu"]'))) return;
      if (event.key === "Escape") setMobileOpen?.(false);
      if (event.key !== "Tab") return;
      const controls = drawerRef.current?.querySelectorAll<HTMLElement>('a[href], button, [tabindex="0"]');
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", onKeyDown); previousFocus?.focus(); };
  }, [mobileOpen, setMobileOpen]);

  const [userProfile, setUserProfile] = useState<UserProfileData>({
    email: "",
    name: "Account",
    initials: "GV",
    isAdmin: false,
  });

  const [sidebarPermissions, setSidebarPermissions] = useState<SidebarPermissionsConfig>({});

  useEffect(() => {
    const fetchUserAndPermissions = async () => {
      try {
        const { createClient } = await import("@/utils/supabase/client");
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const email = user.email || "";
          const name =
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            (email ? email.split("@")[0] : "User");

          let initials = "GV";
          if (name && name !== "User") {
            const parts = name.trim().split(" ");
            if (parts.length >= 2) {
              initials = `${parts[0][0]}${parts[1][0]}`.toUpperCase();
            } else if (parts[0].length >= 2) {
              initials = parts[0].substring(0, 2).toUpperCase();
            }
          } else if (email) {
            initials = email.substring(0, 2).toUpperCase();
          }

          const { checkIsAdminAction } = await import("@/app/actions/kyc");
          const isAdmin = await checkIsAdminAction();

          // Fetch billing subscription & balance info
          let planName: string | undefined;
          let balanceMinutes: number | undefined;
          try {
            // 1. Direct fast lookup from profiles table
            const { data: prof } = await supabase
              .from("profiles")
              .select("current_plan")
              .eq("id", user.id)
              .maybeSingle();

            if (prof?.current_plan) {
              const cp = String(prof.current_plan).toLowerCase();
              if (cp.includes("enterprise") || cp.includes("enterprice") || cp.includes("scale")) planName = "GAP Enterprise";
              else if (cp.includes("gap_core") || cp === "core" || cp.includes("all_in_one")) planName = "GAP Core";
              else if (cp.includes("gap_pro") || cp === "pro") planName = "GAP Pro";
              else if (cp.includes("elite")) planName = "call elite";
              else if (cp.includes("call_pro") || cp.includes("calling_pro") || cp.includes("voice_pro")) planName = "call pro";
              else if (cp.includes("lite") || cp.includes("basic")) planName = "call basic";
              else planName = prof.current_plan.replace(/_/g, " ").toUpperCase();
            }

            // 2. Fetch full billing data and active plan
            const { getBillingDataAction } = await import("@/app/actions/billing");
            const billingData = await getBillingDataAction();
            const isSubUnexpired =
              !billingData?.subscription?.current_period_end ||
              new Date(billingData.subscription.current_period_end).getTime() > Date.now();
            if (billingData?.subscription?.status === "active" && isSubUnexpired) {
              if (billingData.subscription.plans?.name) {
                planName = billingData.subscription.plans.name;
              } else if (billingData.subscription.plan_id) {
                const pid = String(billingData.subscription.plan_id).toLowerCase();
                if (pid.includes("enterprise") || pid.includes("enterprice") || pid.includes("scale")) planName = "GAP Enterprise";
                else if (pid.includes("gap_core") || pid === "core" || pid.includes("all_in_one")) planName = "GAP Core";
                else if (pid.includes("gap_pro") || pid === "pro") planName = "GAP Pro";
                else if (pid.includes("elite")) planName = "call elite";
                else if (pid.includes("call_pro") || pid.includes("calling_pro") || pid.includes("voice_pro")) planName = "call pro";
                else if (pid.includes("lite") || pid.includes("basic")) planName = "call basic";
                else planName = String(billingData.subscription.plan_id);
              }
            } else {
              // No active paid subscription
              planName = "Free";
            }
            balanceMinutes = Math.floor(billingData?.balance || 0);
          } catch (bErr) {
            console.warn("Could not load billing in sidebar:", bErr);
          }

          setUserProfile({ email, name, initials, isAdmin, planName, balanceMinutes });
        }

        const { getSidebarPermissionsAction } = await import("@/app/actions/adminSidebarPermissions");
        const perms = await getSidebarPermissionsAction();
        setSidebarPermissions(perms);
      } catch (e) {
        console.warn("Could not load user profile or sidebar permissions in sidebar:", e);
      }
    };
    fetchUserAndPermissions();
  }, []);

  // 1. Build Navigation items from master registry
  const navItems: Array<{
    name: string;
    href: string;
    icon: AppIcon;
    badge?: string;
    badgeVariant?: "live" | "new" | "default";
  }> = ALL_SIDEBAR_MODULES
    .filter((mod) => mod.category === "navigation")
    .map((mod) => ({
      name: mod.name,
      href: mod.href,
      icon: ICON_MAP[mod.iconName] || HelpCircle,
      badge: mod.badge,
      badgeVariant: mod.badgeVariant,
    }));

  // 2. Add Admin-specific links if admin
  if (userProfile.isAdmin) {
    navItems.push(
      {
        name: "Admin KYC Portal",
        href: "/dashboard/admin/kyc",
        icon: ShieldCheck,
        badge: "ADMIN",
        badgeVariant: "new",
      },
      {
        name: "Integration Admin",
        href: "/dashboard/admin/integrations",
        icon: Shield,
        badge: "ADMIN",
        badgeVariant: "new",
      },
      {
        name: "Sidebar Permissions",
        href: "/dashboard/admin/sidebar-permissions",
        icon: Lock,
        badge: "ADMIN",
        badgeVariant: "new",
      }
    );
  }

  // 3. Filter Navigation items by role permissions
  const filteredNav = navItems.filter((item) => {
    const perm = sidebarPermissions[item.href] || "user";
    if (perm === "admin" && !userProfile.isAdmin) {
      return false;
    }
    return true;
  });

  // 4. Build & Filter System items from master registry
  const systemItems: Array<{
    name: string;
    href: string;
    icon: AppIcon;
    badge?: string;
    badgeVariant?: "live" | "new" | "default";
  }> = ALL_SIDEBAR_MODULES
    .filter((mod) => mod.category === "system")
    .map((mod) => ({
      name: mod.name,
      href: mod.href,
      icon: ICON_MAP[mod.iconName] || HelpCircle,
      badge: mod.badge,
      badgeVariant: mod.badgeVariant,
    }))
    .filter((item) => {
      const perm = sidebarPermissions[item.href] || "user";
      if (perm === "admin" && !userProfile.isAdmin) {
        return false;
      }
      return true;
    });

  const groups = [
    { label: "Workspace", items: filteredNav.filter(item => ["/dashboard", "/dashboard/assistants", "/dashboard/connectors", "/dashboard/workflows"].includes(item.href)) },
    { label: "Engagement", items: filteredNav.filter(item => ["/dashboard/contacts", "/dashboard/campaigns", "/dashboard/whatsapp", "/dashboard/phone-numbers"].includes(item.href)) },
    { label: "Insights", items: filteredNav.filter(item => ["/dashboard/calls", "/dashboard/analytics"].includes(item.href)) },
    { label: "Manage", items: [...filteredNav.filter(item => ["/dashboard/billing", "/dashboard/profile"].includes(item.href)), ...systemItems] },
    { label: "Administration", items: filteredNav.filter(item => item.href.startsWith("/dashboard/admin/")) },
  ];

  const groupedHrefs = new Set(groups.flatMap(group => group.items.map(item => item.href)));
  const otherItems = filteredNav.filter(item => !groupedHrefs.has(item.href));
  if (otherItems.length) groups.push({ label: "More", items: otherItems });

  const navigation = (collapsed: boolean, mobile = false) => (
    <nav aria-label="Main navigation" className="space-y-5 px-3 pb-4">
      {groups.filter(group => group.items.length > 0).map(group => (
        <div key={group.label}>
          {!collapsed && <h2 className="mb-1.5 px-3 text-[11px] font-medium leading-5 text-neutral-500">{group.label}</h2>}
          <div className="space-y-0.5">
            {group.items.map(item => <SidebarNavItem key={item.href} {...item} isCollapsed={collapsed} isActive={pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`))} onClick={mobile ? () => setMobileOpen?.(false) : undefined} />)}
          </div>
        </div>
      ))}
    </nav>
  );

  const footer = (collapsed: boolean, mobile = false) => (
    <div className="shrink-0 pt-3">
      <SidebarEngineCard isCollapsed={collapsed} planName={userProfile.planName} balanceMinutes={userProfile.balanceMinutes} onClick={mobile ? () => setMobileOpen?.(false) : undefined} />
      <SidebarUserProfileTile userProfile={userProfile} isCollapsed={collapsed} onMobileClose={mobile ? () => setMobileOpen?.(false) : undefined} />
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileOpen?.(false)} aria-hidden="true" />
          <div ref={drawerRef} role="dialog" aria-modal="true" aria-label="Navigation" className="relative flex h-dvh w-[280px] max-w-[90vw] flex-col bg-[#f7f7f5] shadow-xl">
            <div className="flex shrink-0 items-center pr-3">
              <div className="min-w-0 flex-1"><SidebarHeader onMobileClose={() => setMobileOpen?.(false)} /></div>
              <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen?.(false)} className="shrink-0 rounded-md p-2 text-neutral-600 hover:bg-neutral-200 focus-visible:ring-2 focus-visible:ring-neutral-700"><X className="h-5 w-5" /></button>
            </div>
            <ScrollArea className="min-h-0 flex-1">{navigation(false, true)}</ScrollArea>
            {footer(false, true)}
          </div>
        </div>
      )}
      <aside aria-label="Sidebar" className={cn("fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-neutral-200 bg-[#f7f7f5] text-neutral-900 transition-[width] duration-200 motion-reduce:transition-none md:flex", isCollapsed ? "w-16" : "w-[260px]")}>
        {isCollapsed ? <button type="button" aria-label="Expand sidebar" onClick={() => setIsPinned?.(true)} className="mx-auto my-5 rounded-md p-2 text-neutral-600 hover:bg-neutral-200 focus-visible:ring-2 focus-visible:ring-neutral-700"><PanelLeftOpen className="h-5 w-5" /></button> : <SidebarHeader isPinned={isPinned} setIsPinned={setIsPinned} />}
        <ScrollArea className="min-h-0 flex-1">{navigation(isCollapsed)}</ScrollArea>
        {footer(isCollapsed)}
      </aside>
    </>
  );
}

export function SidebarDemo() {
  return (
    <div className="flex h-screen w-screen flex-row">
      <SessionNavBar />
      <main className="flex h-screen grow flex-col overflow-auto pl-16" />
    </div>
  );
}

export default SessionNavBar;
