import * as React from "react";
import { HugeiconsIcon, type HugeiconsProps, type IconSvgElement } from "@hugeicons/react";
import {
  Activity01Icon,
  AddCircleIcon,
  Alert02Icon,
  AlertCircleIcon,
  Analytics01Icon,
  ArrowDown01Icon,
  ArrowDownLeft01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowUpRight01Icon,
  BarChartIcon,
  Bookmark01Icon,
  BotIcon,
  Briefcase01Icon,
  Building03Icon,
  Calendar03Icon,
  Call02Icon,
  CallEnd01Icon,
  CallIcon,
  CallOutgoing01Icon,
  CallOutgoing02Icon,
  Cancel01Icon,
  CancelCircleIcon,
  ChartIncreaseIcon,
  ChartLineData01Icon,
  CheckmarkBadge01Icon,
  CheckmarkCircle02Icon,
  CircleIcon,
  Clock01Icon,
  Clock03Icon,
  CloudDownloadIcon,
  CodeIcon,
  Copy01Icon,
  CpuIcon,
  CreditCardIcon,
  CrownIcon,
  DashboardSquare01Icon,
  Database01Icon,
  DatabaseSyncIcon,
  Delete02Icon,
  Download01Icon,
  File02Icon,
  FileSpreadsheetIcon,
  FilterIcon,
  FingerPrintIcon,
  FloppyDiskIcon,
  GitBranchIcon,
  Globe02Icon,
  GlobeIcon,
  HeadphonesIcon,
  HelpCircleIcon,
  Home01Icon,
  Idea01Icon,
  InboxIcon,
  Key01Icon,
  Layers01Icon,
  Link01Icon,
  LinkSquare02Icon,
  Loading03Icon,
  LockPasswordIcon,
  Login01Icon,
  Logout01Icon,
  MagicWand01Icon,
  Mail01Icon,
  Megaphone01Icon,
  Menu01Icon,
  Message01Icon,
  Mic01Icon,
  MicOff01Icon,
  MinusSignIcon,
  MoreVerticalIcon,
  Notification01Icon,
  PauseIcon,
  PlayCircleIcon,
  PlayIcon,
  PlusSignIcon,
  Radio01Icon,
  RefreshIcon,
  RotateLeft01Icon,
  Search01Icon,
  SecurityBlockIcon,
  SecurityCheckIcon,
  SentIcon,
  ServerStack01Icon,
  ServerStack03Icon,
  Settings01Icon,
  Settings02Icon,
  Share01Icon,
  Shield01Icon,
  SidebarLeft01Icon,
  SidebarLeftIcon,
  SignalFull02Icon,
  SlidersHorizontalIcon,
  SlidersVerticalIcon,
  SparklesIcon,
  SplitIcon,
  SquareIcon,
  SquareUnlock01Icon,
  StarIcon,
  Tag01Icon,
  Target01Icon,
  TerminalIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  Tick02Icon,
  Timer02Icon,
  TransactionHistoryIcon,
  UnfoldMoreIcon,
  Upload01Icon,
  UserCheck01Icon,
  UserIcon,
  UserMultiple02Icon,
  UserRemove01Icon,
  ViewIcon,
  ViewOffIcon,
  VolumeHighIcon,
  VolumeMute01Icon,
  Wallet01Icon,
  WebhookIcon,
  Wrench01Icon,
  ZapIcon,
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

export const Activity = createHugeIcon(Activity01Icon, "Activity");
export const AlertCircle = createHugeIcon(AlertCircleIcon, "AlertCircle");
export const AlertTriangle = createHugeIcon(Alert02Icon, "AlertTriangle");
export const ArrowDownLeft = createHugeIcon(ArrowDownLeft01Icon, "ArrowDownLeft");
export const ArrowLeft = createHugeIcon(ArrowLeft01Icon, "ArrowLeft");
export const ArrowRight = createHugeIcon(ArrowRight01Icon, "ArrowRight");
export const ArrowUp = createHugeIcon(ArrowUp01Icon, "ArrowUp");
export const ArrowUpRight = createHugeIcon(ArrowUpRight01Icon, "ArrowUpRight");
export const BadgeCheck = createHugeIcon(CheckmarkBadge01Icon, "BadgeCheck");
export const BarChart2 = createHugeIcon(BarChartIcon, "BarChart2");
export const BarChart3 = createHugeIcon(Analytics01Icon, "BarChart3");
export const Bell = createHugeIcon(Notification01Icon, "Bell");
export const Bookmark = createHugeIcon(Bookmark01Icon, "Bookmark");
export const Bot = createHugeIcon(BotIcon, "Bot");
export const Briefcase = createHugeIcon(Briefcase01Icon, "Briefcase");
export const Building2 = createHugeIcon(Building03Icon, "Building2");
export const Calendar = createHugeIcon(Calendar03Icon, "Calendar");
export const Check = createHugeIcon(Tick02Icon, "Check");
export const CheckCircle2 = createHugeIcon(CheckmarkCircle02Icon, "CheckCircle2");
export const ChevronDown = createHugeIcon(ArrowDown01Icon, "ChevronDown");
export const ChevronLeft = createHugeIcon(ArrowLeft01Icon, "ChevronLeft");
export const ChevronRight = createHugeIcon(ArrowRight01Icon, "ChevronRight");
export const ChevronsUpDown = createHugeIcon(UnfoldMoreIcon, "ChevronsUpDown");
export const Circle = createHugeIcon(CircleIcon, "Circle");
export const Clock = createHugeIcon(Clock01Icon, "Clock");
export const Clock3 = createHugeIcon(Clock03Icon, "Clock3");
export const CloudDownload = createHugeIcon(CloudDownloadIcon, "CloudDownload");
export const Code2 = createHugeIcon(CodeIcon, "Code2");
export const Copy = createHugeIcon(Copy01Icon, "Copy");
export const Cpu = createHugeIcon(CpuIcon, "Cpu");
export const CreditCard = createHugeIcon(CreditCardIcon, "CreditCard");
export const Crown = createHugeIcon(CrownIcon, "Crown");
export const Database = createHugeIcon(Database01Icon, "Database");
export const DatabaseZap = createHugeIcon(DatabaseSyncIcon, "DatabaseZap");
export const Download = createHugeIcon(Download01Icon, "Download");
export const ExternalLink = createHugeIcon(LinkSquare02Icon, "ExternalLink");
export const Eye = createHugeIcon(ViewIcon, "Eye");
export const EyeOff = createHugeIcon(ViewOffIcon, "EyeOff");
export const FileSpreadsheet = createHugeIcon(FileSpreadsheetIcon, "FileSpreadsheet");
export const FileText = createHugeIcon(File02Icon, "FileText");
export const Filter = createHugeIcon(FilterIcon, "Filter");
export const Fingerprint = createHugeIcon(FingerPrintIcon, "Fingerprint");
export const GitBranch = createHugeIcon(GitBranchIcon, "GitBranch");
export const Globe = createHugeIcon(GlobeIcon, "Globe");
export const Globe2 = createHugeIcon(Globe02Icon, "Globe2");
export const Headphones = createHugeIcon(HeadphonesIcon, "Headphones");
export const HelpCircle = createHugeIcon(HelpCircleIcon, "HelpCircle");
export const History = createHugeIcon(TransactionHistoryIcon, "History");
export const Home = createHugeIcon(Home01Icon, "Home");
export const Inbox = createHugeIcon(InboxIcon, "Inbox");
export const KeyRound = createHugeIcon(Key01Icon, "KeyRound");
export const Layers = createHugeIcon(Layers01Icon, "Layers");
export const LayoutDashboard = createHugeIcon(DashboardSquare01Icon, "LayoutDashboard");
export const Lightbulb = createHugeIcon(Idea01Icon, "Lightbulb");
export const LineChart = createHugeIcon(ChartLineData01Icon, "LineChart");
export const Link2 = createHugeIcon(Link01Icon, "Link2");
export const Loader2 = createHugeIcon(Loading03Icon, "Loader2");
export const Lock = createHugeIcon(LockPasswordIcon, "Lock");
export const LogIn = createHugeIcon(Login01Icon, "LogIn");
export const LogOut = createHugeIcon(Logout01Icon, "LogOut");
export const Mail = createHugeIcon(Mail01Icon, "Mail");
export const Megaphone = createHugeIcon(Megaphone01Icon, "Megaphone");
export const Menu = createHugeIcon(Menu01Icon, "Menu");
export const MessageSquare = createHugeIcon(Message01Icon, "MessageSquare");
export const Mic = createHugeIcon(Mic01Icon, "Mic");
export const MicOff = createHugeIcon(MicOff01Icon, "MicOff");
export const Minus = createHugeIcon(MinusSignIcon, "Minus");
export const MoreVertical = createHugeIcon(MoreVerticalIcon, "MoreVertical");
export const PanelLeftClose = createHugeIcon(SidebarLeft01Icon, "PanelLeftClose");
export const PanelLeftOpen = createHugeIcon(SidebarLeftIcon, "PanelLeftOpen");
export const Pause = createHugeIcon(PauseIcon, "Pause");
export const Phone = createHugeIcon(CallIcon, "Phone");
export const PhoneCall = createHugeIcon(Call02Icon, "PhoneCall");
export const PhoneForwarded = createHugeIcon(CallOutgoing01Icon, "PhoneForwarded");
export const PhoneOff = createHugeIcon(CallEnd01Icon, "PhoneOff");
export const PhoneOutgoing = createHugeIcon(CallOutgoing02Icon, "PhoneOutgoing");
export const Play = createHugeIcon(PlayIcon, "Play");
export const PlayCircle = createHugeIcon(PlayCircleIcon, "PlayCircle");
export const Plus = createHugeIcon(PlusSignIcon, "Plus");
export const PlusCircle = createHugeIcon(AddCircleIcon, "PlusCircle");
export const Radio = createHugeIcon(Radio01Icon, "Radio");
export const RefreshCw = createHugeIcon(RefreshIcon, "RefreshCw");
export const RotateCcw = createHugeIcon(RotateLeft01Icon, "RotateCcw");
export const Save = createHugeIcon(FloppyDiskIcon, "Save");
export const Search = createHugeIcon(Search01Icon, "Search");
export const Send = createHugeIcon(SentIcon, "Send");
export const Server = createHugeIcon(ServerStack01Icon, "Server");
export const ServerCrash = createHugeIcon(ServerStack03Icon, "ServerCrash");
export const Settings = createHugeIcon(Settings01Icon, "Settings");
export const Settings2 = createHugeIcon(Settings02Icon, "Settings2");
export const Share2 = createHugeIcon(Share01Icon, "Share2");
export const Shield = createHugeIcon(Shield01Icon, "Shield");
export const ShieldAlert = createHugeIcon(SecurityBlockIcon, "ShieldAlert");
export const ShieldCheck = createHugeIcon(SecurityCheckIcon, "ShieldCheck");
export const Signal = createHugeIcon(SignalFull02Icon, "Signal");
export const Sliders = createHugeIcon(SlidersVerticalIcon, "Sliders");
export const SlidersHorizontal = createHugeIcon(SlidersHorizontalIcon, "SlidersHorizontal");
export const Sparkles = createHugeIcon(SparklesIcon, "Sparkles");
export const Split = createHugeIcon(SplitIcon, "Split");
export const Square = createHugeIcon(SquareIcon, "Square");
export const Star = createHugeIcon(StarIcon, "Star");
export const Tag = createHugeIcon(Tag01Icon, "Tag");
export const Target = createHugeIcon(Target01Icon, "Target");
export const Terminal = createHugeIcon(TerminalIcon, "Terminal");
export const ThumbsDown = createHugeIcon(ThumbsDownIcon, "ThumbsDown");
export const ThumbsUp = createHugeIcon(ThumbsUpIcon, "ThumbsUp");
export const TimerReset = createHugeIcon(Timer02Icon, "TimerReset");
export const Trash2 = createHugeIcon(Delete02Icon, "Trash2");
export const TrendingUp = createHugeIcon(ChartIncreaseIcon, "TrendingUp");
export const Unlock = createHugeIcon(SquareUnlock01Icon, "Unlock");
export const Upload = createHugeIcon(Upload01Icon, "Upload");
export const User = createHugeIcon(UserIcon, "User");
export const UserCheck = createHugeIcon(UserCheck01Icon, "UserCheck");
export const UserX = createHugeIcon(UserRemove01Icon, "UserX");
export const Users = createHugeIcon(UserMultiple02Icon, "Users");
export const Volume2 = createHugeIcon(VolumeHighIcon, "Volume2");
export const VolumeX = createHugeIcon(VolumeMute01Icon, "VolumeX");
export const Wallet = createHugeIcon(Wallet01Icon, "Wallet");
export const Wand2 = createHugeIcon(MagicWand01Icon, "Wand2");
export const Webhook = createHugeIcon(WebhookIcon, "Webhook");
export const Wrench = createHugeIcon(Wrench01Icon, "Wrench");
export const X = createHugeIcon(Cancel01Icon, "X");
export const XCircle = createHugeIcon(CancelCircleIcon, "XCircle");
export const Zap = createHugeIcon(ZapIcon, "Zap");

export { HugeiconsIcon };
