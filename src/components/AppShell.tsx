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
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900">
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            LIFEWISE AI
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-teal-50 text-teal-800"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? "text-teal-700" : "text-slate-400"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-3">
          {hasRoadmap && (
            <div className="px-1">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Journey progress</span>
                <span className="font-mono-tabular font-medium text-slate-900">
                  {completionPercent}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-teal-700 transition-transform duration-300 origin-left"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onChangeLanguage}
            className="flex min-h-[42px] w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <span className="flex items-center gap-2 truncate">
              <Globe className="h-3.5 w-3.5 shrink-0 text-teal-700" />
              <span className="truncate">
                {langConfig.label} · {langConfig.nativeLabel}
              </span>
            </span>
            <span className="text-teal-700 shrink-0">Change</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Strict Top Bar Contract: Compact 52px mobile / 64px desktop */}
        <header className="sticky top-0 z-20 flex h-[52px] items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:h-16">
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap lg:hidden">
              LIFEWISE AI
            </span>
            <span className="text-slate-300 lg:hidden" aria-hidden="true">
              /
            </span>
            <span className="truncate text-sm font-medium text-slate-700 lg:text-base lg:font-semibold lg:text-slate-900">
              {activeNav.label}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onChangeLanguage}
              aria-label="Change language"
              className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 lg:hidden whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5 text-teal-700" />
              <span>{langConfig.label}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("assistant")}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 sm:px-4 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Mic className="h-4 w-4" />
              <span>Voice Guide</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content Viewport */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:py-8 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation (60px height + 52px top bar = 112px <= 15% of mobile viewport) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden"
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
                  isActive ? "text-teal-700" : "text-slate-500"
                }`}
              >
                <Icon className="h-5 w-5" />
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
