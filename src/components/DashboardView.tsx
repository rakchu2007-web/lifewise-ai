import { useState } from "react";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Compass,
  Map,
  Mic,
  RefreshCw,
} from "lucide-react";
import { getLanguageConfig } from "../data/languages";
import { SAMPLE_JOURNEYS } from "../data/sampleJourneys";
import type { AppSection, JourneyState } from "../types/journey";

interface DashboardViewProps {
  state: JourneyState;
  completedStepsCount: number;
  totalStepsCount: number;
  completionPercent: number;
  completedChecklistCount: number;
  totalChecklistCount: number;
  onNavigate: (section: AppSection) => void;
  onLoadSample: (sampleId: string) => void;
  onStartFresh: () => void;
}

const MENTORSHIP_IMAGE =
  "/src/assets/images/lifewise_career_mentorship_1795785012250.jpg";

export function DashboardView({
  state,
  completedStepsCount,
  totalStepsCount,
  completionPercent,
  completedChecklistCount,
  totalChecklistCount,
  onNavigate,
  onLoadSample,
  onStartFresh,
}: DashboardViewProps) {
  const [imgError, setImgError] = useState(false);
  const langConfig = getLanguageConfig(state.language);
  const activeReminders = state.reminders.filter((r) => r.enabled);
  const greetingName = state.profile.name ? `, ${state.profile.name}` : "";

  return (
    <div className="space-y-8">
      {/* Primary Hero Split — Single Focal Anchor */}
      <section className="grid items-stretch gap-6 lg:grid-cols-12">
        <div className="neon-glass flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-cyan-300">
              {langConfig.label} ({langConfig.nativeLabel}) · Life Journey Continuity Engine
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {state.roadmap
                ? `Welcome back${greetingName}. Here is your next step.`
                : `Welcome${greetingName}. Let’s turn career confusion into a clear plan.`}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {state.roadmap
                ? state.roadmap.nextRecommendedAction
                : langConfig.welcomeSubtext}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate("assistant")}
              className="neon-btn-primary inline-flex min-h-[48px] items-center gap-2.5 rounded-xl px-5 py-2.5 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <Mic className="h-4 w-4" />
              <span>
                {state.roadmap ? "Continue Voice Session" : "Start Talking to LIFEWISE AI"}
              </span>
            </button>

            {state.roadmap ? (
              <button
                type="button"
                onClick={() => onNavigate("roadmap")}
                className="neon-btn-secondary inline-flex min-h-[48px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                <Map className="h-4 w-4 text-cyan-300" />
                <span>Open My Roadmap</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate("opportunities")}
                className="neon-btn-secondary inline-flex min-h-[48px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap"
              >
                <Compass className="h-4 w-4 text-cyan-300" />
                <span>Browse Sample Skills</span>
              </button>
            )}
          </div>
        </div>

        <div className="neon-glass relative overflow-hidden rounded-2xl min-h-[220px] lg:col-span-5">
          {!imgError ? (
            <img
              src={MENTORSHIP_IMAGE}
              alt="Indian recent graduates reviewing a career plan together in a library"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover opacity-85"
            />
          ) : (
            <div className="flex h-full min-h-[220px] items-center justify-center bg-gradient-to-br from-indigo-950 to-purple-950 p-6 text-white">
              <p className="font-display text-base font-semibold">
                Structured career continuity for Indian students
              </p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050514] via-[#090821]/55 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="text-xs text-cyan-300">
              {state.profile.degreeOrField || "Education-to-Employment Transition"}
            </p>
            <p className="mt-1 font-display text-base font-semibold text-white">
              {state.roadmap
                ? state.roadmap.targetRole
                : "Voice-guided career clarity & adaptive roadmaps"}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              {state.roadmap
                ? `${state.roadmap.estimatedDuration} · ${state.adaptations.length} route adaptations`
                : "Stuck on a step? LIFEWISE AI builds an achievable alternative route."}
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column Tabular KPI Strip */}
      <section aria-label="Journey summary metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="neon-glass neon-glass-interactive rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-300">Roadmap Completion</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-cyan-300">
            {completionPercent}%
          </p>
          <p className="mt-1 text-xs text-slate-400 tabular-nums">
            {completedStepsCount} of {totalStepsCount} steps done
          </p>
        </div>

        <div className="neon-glass neon-glass-interactive rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-300">Prep Checklist Ready</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-blue-300">
            {completedChecklistCount}/{totalChecklistCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Resume, projects &amp; interviews
          </p>
        </div>

        <div className="neon-glass neon-glass-interactive rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-300">Continuity Adaptations</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-fuchsia-300">
            {state.adaptations.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Obstacles rerouted to fit life
          </p>
        </div>

        <div className="neon-glass neon-glass-interactive rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-300">Active Reminders</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-violet-300">
            {activeReminders.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Saved locally on this device
          </p>
        </div>
      </section>

      {/* Two-Column Operational Overview: Active Journey Profile & Reminders */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="neon-glass rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Your Continuity Profile
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Automatically updated from your voice and text conversations
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("assistant")}
              className="text-xs font-medium text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
            >
              Update via voice
            </button>
          </div>

          <dl className="mt-4 divide-y divide-white/10 text-sm">
            <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
              <dt className="text-slate-400">Education &amp; Field</dt>
              <dd className="font-medium text-white">
                {state.profile.educationLevel || state.profile.degreeOrField
                  ? [state.profile.educationLevel, state.profile.degreeOrField]
                      .filter(Boolean)
                      .join(" · ")
                  : "Not shared yet — tell LIFEWISE AI"}
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
              <dt className="text-slate-400">Career Interest</dt>
              <dd className="font-medium text-white">
                {state.profile.careerInterest || "Exploring suitable roles"}
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
              <dt className="text-slate-400">Location / Study Time</dt>
              <dd className="font-medium text-white">
                {state.profile.locationOrContext || state.profile.weeklyHours
                  ? [state.profile.locationOrContext, state.profile.weeklyHours]
                      .filter(Boolean)
                      .join(" · ")
                  : "Flexible schedule"}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-slate-400">Known Difficulties &amp; Constraints</dt>
              <dd className="mt-2">
                {state.profile.difficulties.length > 0 ? (
                  <ul className="space-y-1.5 text-sm text-slate-200">
                    {state.profile.difficulties.map((diff, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-fuchsia-400" />
                        <span>{diff}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">
                    Share constraints like no laptop, limited budget, or interview anxiety so your
                    roadmap stays realistic.
                  </p>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div className="neon-glass flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Upcoming Reminders
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Small daily habits build career momentum
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("progress")}
                className="text-xs font-medium text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
              >
                Manage all
              </button>
            </div>

            {activeReminders.length > 0 ? (
              <ul className="mt-4 divide-y divide-white/10">
                {activeReminders.slice(0, 3).map((rem) => (
                  <li key={rem.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white">{rem.title}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {rem.scheduleLabel} ·{" "}
                        <span className="font-mono-tabular text-cyan-200">{rem.timeOfDay}</span>
                      </p>
                    </div>
                    <Bell className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-200">No reminders set yet.</p>
                <p className="mt-1 text-xs text-slate-400">
                  Add a gentle study or practice reminder in the Progress Tracker.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate(state.roadmap ? "roadmap" : "assistant")}
            className="neon-btn-secondary mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium"
          >
            <CheckCircle2 className="h-4 w-4 text-cyan-300" />
            <span>{state.roadmap ? "Review Next Roadmap Step" : "Generate My First Roadmap"}</span>
          </button>
        </div>
      </section>

      {/* Demonstration Sample Journeys Switcher */}
      <section className="neon-glass rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Demonstration Student Journeys (Sample Data)
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Switch between realistic Indian student scenarios or start a clean personal session.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartFresh}
            className="neon-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium whitespace-nowrap self-start sm:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5 text-cyan-300" />
            <span>Start Fresh Journey</span>
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {SAMPLE_JOURNEYS.map((sample) => {
            const isActive = state.activeSampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onLoadSample(sample.id)}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                  isActive
                    ? "border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.16)]"
                    : "border-white/12 bg-white/[0.03] hover:border-fuchsia-400/50 hover:bg-white/[0.06]"
                }`}
              >
                <div>
                  <p className="text-xs text-fuchsia-300">
                    Sample · {sample.languageTag}
                    {isActive ? " · Currently Loaded" : ""}
                  </p>
                  <p className="mt-1 font-display text-sm font-semibold text-white">
                    {sample.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {sample.highlight}
                  </p>
                </div>
                <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300">
                  <span>{isActive ? "Reload sample" : "Load sample"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
