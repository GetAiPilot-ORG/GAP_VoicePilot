import * as React from "react";
import { HugeiconsIcon, type HugeiconsProps, type IconSvgElement } from "@hugeicons/react";
import {
  Alert02Icon,
  AlertCircleIcon,
  ArrowDown01Icon,
  Briefcase01Icon,
  Building03Icon,
  Call02Icon,
  CallIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  File02Icon,
  Globe02Icon,
  Loading03Icon,
  RefreshIcon,
  SecurityCheckIcon,
  ServerStack03Icon,
  SlidersHorizontalIcon,
  Target01Icon,
  Tick02Icon,
  UserIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";

export type AppIconProps = Omit<HugeiconsProps, "icon" | "altIcon" | "ref">;

export type AppIcon = React.ForwardRefExoticComponent<
  AppIconProps & React.RefAttributes<SVGSVGElement>
>;

function createHugeIcon(icon: IconSvgElement, displayName: string): AppIcon {
  const Component = React.forwardRef<SVGSVGElement, AppIconProps>(
    ({ size = 24, ...props }, ref) => (
      <HugeiconsIcon ref={ref} icon={icon} size={size} {...props} />
    )
  );
  Component.displayName = displayName;
  return Component;
}

export const AlertCircle = createHugeIcon(AlertCircleIcon, "AlertCircle");
export const AlertTriangle = createHugeIcon(Alert02Icon, "AlertTriangle");
export const Briefcase = createHugeIcon(Briefcase01Icon, "Briefcase");
export const Building2 = createHugeIcon(Building03Icon, "Building2");
export const Check = createHugeIcon(Tick02Icon, "Check");
export const CheckCircle2 = createHugeIcon(CheckmarkCircle02Icon, "CheckCircle2");
export const ChevronDown = createHugeIcon(ArrowDown01Icon, "ChevronDown");
export const Clock = createHugeIcon(Clock01Icon, "Clock");
export const FileText = createHugeIcon(File02Icon, "FileText");
export const Globe2 = createHugeIcon(Globe02Icon, "Globe2");
export const Loader2 = createHugeIcon(Loading03Icon, "Loader2");
export const Phone = createHugeIcon(CallIcon, "Phone");
export const PhoneCall = createHugeIcon(Call02Icon, "PhoneCall");
export const RefreshCw = createHugeIcon(RefreshIcon, "RefreshCw");
export const ServerCrash = createHugeIcon(ServerStack03Icon, "ServerCrash");
export const ShieldCheck = createHugeIcon(SecurityCheckIcon, "ShieldCheck");
export const SlidersHorizontal = createHugeIcon(SlidersHorizontalIcon, "SlidersHorizontal");
export const Target = createHugeIcon(Target01Icon, "Target");
export const User = createHugeIcon(UserIcon, "User");
export const Users = createHugeIcon(UserMultiple02Icon, "Users");

export { HugeiconsIcon };
