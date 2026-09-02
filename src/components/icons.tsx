import type { SVGProps } from "react";
import {
  Home,
  Book,
  NotebookPen,
  Layers,
  Target,
  Search,
  Pencil,
  Clock,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  Flag,
  Bookmark,
  RefreshCw,
  Sun,
  Moon,
  Globe,
  Menu,
  User,
  ArrowRight,
  Shield,
  TrendingUp,
  Calendar,
  Bell,
  LogOut,
  Filter,
  Sparkles,
  Link as LinkIcon,
  LayoutDashboard,
  ListChecks,
  FileText,
  CircleGauge,
  SlidersHorizontal,
  Award,
  Flame,
  Zap,
  Brain,
  BarChart3,
  PencilLine,
  PlayCircle,
  Timer,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Star,
  Trophy,
  BookOpen,
  GraduationCap,
  FileStack,
  Newspaper,
  CalendarDays,
  Settings,
  UserCircle,
  Building2,
  Landmark,
  Mail,
  type LucideProps,
} from "lucide-react";

type IconProps = SVGProps<SVGSVGElement>;

/* eslint-disable react/display-name */
const wrap =
  (Icon: React.ComponentType<LucideProps>) =>
  (p: IconProps) =>
    <Icon width={18} height={18} strokeWidth={1.8} aria-hidden {...p} />;

export const IconHome = wrap(Home);
export const IconBook = wrap(Book);
export const IconNotebook = wrap(NotebookPen);
export const IconLayers = wrap(Layers);
export const IconTarget = wrap(Target);
export const IconSearch = wrap(Search);
export const IconPencil = wrap(Pencil);
export const IconClock = wrap(Clock);
export const IconCheck = wrap(Check);
export const IconX = wrap(X);
export const IconChevronDown = wrap(ChevronDown);
export const IconChevronRight = wrap(ChevronRight);
export const IconChevronLeft = wrap(ChevronLeft);
export const IconChevronUp = wrap(ChevronUp);
export const IconFlag = wrap(Flag);
export const IconBookmark = wrap(Bookmark);
export const IconNote = wrap(NotebookPen);
export const IconRefresh = wrap(RefreshCw);
export const IconSun = wrap(Sun);
export const IconMoon = wrap(Moon);
export const IconGlobe = wrap(Globe);
export const IconMenu = wrap(Menu);
export const IconUser = wrap(User);
export const IconArrowRight = wrap(ArrowRight);
export const IconShield = wrap(Shield);
export const IconTrend = wrap(TrendingUp);
export const IconCalendar = wrap(Calendar);
export const IconBell = wrap(Bell);
export const IconLogout = wrap(LogOut);
export const IconFilter = wrap(Filter);
export const IconSparkle = wrap(Sparkles);
export const IconLink = wrap(LinkIcon);

export const IconDashboard = wrap(LayoutDashboard);
export const IconList = wrap(ListChecks);
export const IconMaterial = wrap(FileText);
export const IconGauge = wrap(CircleGauge);
export const IconSettings = wrap(SlidersHorizontal);
export const IconAward = wrap(Award);
export const IconFlame = wrap(Flame);
export const IconZap = wrap(Zap);
export const IconBrain = wrap(Brain);
export const IconAnalytics = wrap(BarChart3);
export const IconPractice = wrap(PencilLine);
export const IconPlay = wrap(PlayCircle);
export const IconTimer = wrap(Timer);
export const IconCheckCircle = wrap(CheckCircle2);
export const IconXCircle = wrap(XCircle);
export const IconWarning = wrap(AlertTriangle);
export const IconInfo = wrap(Info);
export const IconStar = wrap(Star);
export const IconTrophy = wrap(Trophy);
export const IconBookOpen = wrap(BookOpen);
export const IconGraduation = wrap(GraduationCap);
export const IconPapers = wrap(FileStack);
export const IconNewspaper = wrap(Newspaper);
export const IconCalendarDays = wrap(CalendarDays);
export const IconSettings2 = wrap(Settings);
export const IconProfile = wrap(UserCircle);
export const IconOrg = wrap(Building2);
export const IconGovt = wrap(Landmark);
export const IconMail = wrap(Mail);

export const icons = {
  home: IconHome,
  book: IconBook,
  layers: IconLayers,
  target: IconTarget,
  search: IconSearch,
  pencil: IconPencil,
  clock: IconClock,
  check: IconCheck,
  x: IconX,
  chevronDown: IconChevronDown,
  chevronRight: IconChevronRight,
  chevronLeft: IconChevronLeft,
  chevronUp: IconChevronUp,
  flag: IconFlag,
  bookmark: IconBookmark,
  note: IconNote,
  refresh: IconRefresh,
  sun: IconSun,
  moon: IconMoon,
  globe: IconGlobe,
  menu: IconMenu,
  user: IconUser,
  arrowRight: IconArrowRight,
  shield: IconShield,
  trend: IconTrend,
  calendar: IconCalendar,
  bell: IconBell,
  logout: IconLogout,
  filter: IconFilter,
  sparkle: IconSparkle,
  link: IconLink,
  dashboard: IconDashboard,
  list: IconList,
  material: IconMaterial,
  gauge: IconGauge,
  settings: IconSettings,
  award: IconAward,
  flame: IconFlame,
  zap: IconZap,
  brain: IconBrain,
  analytics: IconAnalytics,
  practice: IconPractice,
  play: IconPlay,
  timer: IconTimer,
  checkCircle: IconCheckCircle,
  xCircle: IconXCircle,
  warning: IconWarning,
  info: IconInfo,
  star: IconStar,
  trophy: IconTrophy,
  bookOpen: IconBookOpen,
  graduation: IconGraduation,
  papers: IconPapers,
  newspaper: IconNewspaper,
  calendarDays: IconCalendarDays,
  profile: IconProfile,
  org: IconOrg,
};

export type IconName = keyof typeof icons;