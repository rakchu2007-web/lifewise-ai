import type { ReactNode } from "react";
import {
  Compass,
  Globe,
  Home,
  Map,
  Mic,
  TrendingUp,
} from "lucide-react";
import { getLanguageConfig } from "../data/languages";
import type { AppSection, LanguageCode } from "../types/journey";

interface AppShellProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  language: LanguageCode;
  onChangeLanguage: () => void;
  completionPercent: number;
  hasRoadmap: boolean;
  children: ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppSection;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}> = [
  { id: "dashboard", label: "Home Dashboard", shortLabel: "Home", icon: Home },
  { id: "assistant", label: "AI Voice Assistant", shortLabel: "Voice AI", icon: Mic },
  { id: "roadmap", label: "Personalized Roadmap", shortLabel: "Roadmap", icon: Map },
  {
    id: "opportunities",
    label: "Opportunities & Resources",
    shortLabel: "Explore",
    icon: Compass,
  },
  {
    id: "progress",
    label: "Journey Progress",
    shortLabel: "Progress",
    icon: TrendingUp,
  },
];

export function AppShell({
  activeSection,
  onNavigate,
  language,
  onChangeLanguage,
  completionPercent,
  hasRoadmap,
  children,
}: AppShellProps) {
  const langConfig = getLanguageConfig(language);
  const activeNav = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];

  return (
    <div className="relative min-h-screen text-slate-100">
      {/* Desktop Left Frosted Glass Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/10 bg-[#080a1c]/80 backdrop-blur-xl lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-6">
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="neon-text-brand font-display text-lg font-extrabold tracking-tight whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            LIFEWISE AI
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? "border border-cyan-400/35 bg-gradient-to-r from-cyan-500/20 via-blue-500/15 to-fuchsia-500/15 text-white shadow-[0_0_18px_rgba(34,211,238,0.14)]"
                    : "border border-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? "text-cyan-300" : "text-slate-400"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          {hasRoadmap && (
            <div className="px-1">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Journey progress</span>
                <span className="font-mono-tabular font-semibold text-cyan-300">
                  {completionPercent}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 transition-all duration-300"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onChangeLanguage}
            className="neon-btn-secondary flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium"
          >
            <span className="flex items-center gap-2 truncate">
              <Globe className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <span className="truncate text-slate-200">
                {langConfig.label} · {langConfig.nativeLabel}
              </span>
            </span>
            <span className="text-cyan-300 shrink-0">Change</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Compact Frosted Glass Top Bar */}
        <header className="sticky top-0 z-20 flex h-[54px] items-center justify-between gap-4 border-b border-white/10 bg-[#07091b]/75 px-4 backdrop-blur-xl sm:px-6 lg:h-16">
          <div className="flex min-w-0 items-center gap-2">
            <span className="neon-text-brand font-display text-base font-extrabold tracking-tight whitespace-nowrap lg:hidden">
              LIFEWISE AI
            </span>
            <span className="text-slate-500 lg:hidden" aria-hidden="true">
              /
            </span>
            <span className="truncate text-sm font-medium text-slate-200 lg:text-base lg:font-semibold lg:text-white">
              {activeNav.label}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onChangeLanguage}
              aria-label="Change language"
              className="neon-btn-secondary flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium lg:hidden whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5 text-cyan-300" />
              <span>{langConfig.label}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("assistant")}
              className="neon-btn-primary inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 sm:px-4 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <Mic className="h-4 w-4" />
              <span>Voice Guide</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content Viewport */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:py-8 lg:pb-12">
          <div key={activeSection} className="animate-page-enter">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation (60px height, touch-friendly) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/12 bg-[#07091b]/88 backdrop-blur-xl lg:hidden"
      >
        <div className="grid h-[60px] grid-cols-5 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                  isActive ? "text-cyan-300" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? "drop-shadow-[0_0_8px_rgba(34,211,238,0.75)]" : ""
                  }`}
                />
                <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
