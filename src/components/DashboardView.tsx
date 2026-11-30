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
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-teal-700">
              {langConfig.label} ({langConfig.nativeLabel}) · Life Journey Continuity Engine
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {state.roadmap
                ? `Welcome back${greetingName}. Here is your next step.`
                : `Welcome${greetingName}. Let’s turn career confusion into a clear plan.`}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {state.roadmap
                ? state.roadmap.nextRecommendedAction
                : langConfig.welcomeSubtext}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate("assistant")}
              className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Mic className="h-4 w-4" />
              <span>{state.roadmap ? "Continue Voice Session" : "Start Talking to LIFEWISE AI"}</span>
            </button>

            {state.roadmap ? (
              <button
                type="button"
                onClick={() => onNavigate("roadmap")}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap"
              >
                <Map className="h-4 w-4 text-teal-700" />
                <span>Open My Roadmap</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate("opportunities")}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap"
              >
                <Compass className="h-4 w-4 text-teal-700" />
                <span>Browse Sample Skills</span>
              </button>
            )}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 min-h-[220px] lg:col-span-5">
          {!imgError ? (
            <img
              src={MENTORSHIP_IMAGE}
              alt="Indian recent graduates reviewing a career plan together in a library"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[220px] items-center justify-center bg-gradient-to-br from-slate-800 to-teal-950 p-6 text-white">
              <p className="font-display text-base font-semibold">
                Structured career continuity for Indian students
              </p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="text-xs text-teal-200">
              {state.profile.degreeOrField || "Education-to-Employment Transition"}
            </p>
            <p className="mt-1 font-display text-base font-semibold">
              {state.roadmap
                ? state.roadmap.targetRole
                : "Voice-guided career clarity & adaptive roadmaps"}
            </p>
            <p className="mt-1 text-xs text-slate-200">
              {state.roadmap
                ? `${state.roadmap.estimatedDuration} · ${state.adaptations.length} route adaptations`
                : "Stuck on a step? LIFEWISE AI builds an achievable alternative route."}
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column Tabular KPI Strip */}
      <section aria-label="Journey summary metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Roadmap Completion</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-900">
            {completionPercent}%
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {completedStepsCount} of {totalStepsCount} steps done
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Prep Checklist Ready</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-900">
            {completedChecklistCount}/{totalChecklistCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Resume, projects &amp; interviews
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Continuity Adaptations</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-900">
            {state.adaptations.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Obstacles rerouted to fit life
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Active Reminders</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-900">
            {activeReminders.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Saved locally on this device
          </p>
        </div>
      </section>

      {/* Two-Column Operational Overview: Active Journey Profile & Reminders */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Your Continuity Profile
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Automatically updated from your voice and text conversations
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("assistant")}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
            >
              Update via voice
            </button>
          </div>

          <dl className="mt-4 divide-y divide-slate-100 text-sm">
            <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
              <dt className="text-slate-500">Education &amp; Field</dt>
              <dd className="font-medium text-slate-900">
                {state.profile.educationLevel || state.profile.degreeOrField
                  ? [state.profile.educationLevel, state.profile.degreeOrField]
                      .filter(Boolean)
                      .join(" · ")
                  : "Not shared yet — tell LIFEWISE AI"}
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
              <dt className="text-slate-500">Career Interest</dt>
              <dd className="font-medium text-slate-900">
                {state.profile.careerInterest || "Exploring suitable roles"}
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
              <dt className="text-slate-500">Location / Study Time</dt>
              <dd className="font-medium text-slate-900">
                {state.profile.locationOrContext || state.profile.weeklyHours
                  ? [state.profile.locationOrContext, state.profile.weeklyHours]
                      .filter(Boolean)
                      .join(" · ")
                  : "Flexible schedule"}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-slate-500">Known Difficulties &amp; Constraints</dt>
              <dd className="mt-2">
                {state.profile.difficulties.length > 0 ? (
                  <ul className="space-y-1.5 text-sm text-slate-800">
                    {state.profile.difficulties.map((diff, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                        <span>{diff}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">
                    Share constraints like no laptop, limited budget, or interview anxiety so your
                    roadmap stays realistic.
                  </p>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Upcoming Reminders
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Small daily habits build career momentum
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("progress")}
                className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
              >
                Manage all
              </button>
            </div>

            {activeReminders.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {activeReminders.slice(0, 3).map((rem) => (
                  <li key={rem.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">{rem.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {rem.scheduleLabel} · <span className="font-mono-tabular">{rem.timeOfDay}</span>
                      </p>
                    </div>
                    <Bell className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600">No reminders set yet.</p>
                <p className="mt-1 text-xs text-slate-500">
                  Add a gentle study or practice reminder in the Progress Tracker.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate(state.roadmap ? "roadmap" : "assistant")}
            className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            <CheckCircle2 className="h-4 w-4 text-teal-700" />
            <span>{state.roadmap ? "Review Next Roadmap Step" : "Generate My First Roadmap"}</span>
          </button>
        </div>
      </section>

      {/* Demonstration Sample Journeys Switcher */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Demonstration Student Journeys (Sample Data)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Switch between realistic Indian student scenarios or start a clean personal session.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartFresh}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap self-start sm:self-auto"
          >
            <RefreshCw className="h-3.5 w-3.5" />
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
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                  isActive
                    ? "border-teal-700 bg-teal-50/40"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div>
                  <p className="text-xs text-slate-500">
                    Sample · {sample.languageTag}
                    {isActive ? " · Currently Loaded" : ""}
                  </p>
                  <p className="mt-1 font-display text-sm font-semibold text-slate-900">
                    {sample.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {sample.highlight}
                  </p>
                </div>
                <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-teal-700">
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
