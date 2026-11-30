import { useState } from "react";
import {
  Bell,
  Download,
  GitBranch,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import type { AppSection, JourneyState, ReminderItem } from "../types/journey";

interface ProgressTrackerViewProps {
  state: JourneyState;
  completedStepsCount: number;
  totalStepsCount: number;
  completionPercent: number;
  completedChecklistCount: number;
  totalChecklistCount: number;
  onAddReminder: (reminder: Omit<ReminderItem, "id" | "enabled">) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onResetJourney: () => void;
  onNavigate: (section: AppSection) => void;
}

export function ProgressTrackerView({
  state,
  completedStepsCount,
  totalStepsCount,
  completionPercent,
  completedChecklistCount,
  totalChecklistCount,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onResetJourney,
  onNavigate,
}: ProgressTrackerViewProps) {
  const [title, setTitle] = useState("");
  const [scheduleLabel, setScheduleLabel] = useState("Mon, Wed, Fri");
  const [timeOfDay, setTimeOfDay] = useState("07:00 PM");
  const [confirmReset, setConfirmReset] = useState(false);

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddReminder({
      title: title.trim(),
      scheduleLabel,
      timeOfDay,
    });
    setTitle("");
  };

  const handleExportSnapshot = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lifewise-journey-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const phaseBreakdown = state.roadmap
    ? state.roadmap.phases.map((phase) => {
        const done = phase.steps.filter((s) => s.status === "completed").length;
        const total = phase.steps.length;
        const pct = total > 0 ? Math.round((done / total) * 100) : 0;
        return {
          id: phase.id,
          label: `0${phase.phaseNumber}. ${phase.title}`,
          duration: phase.duration,
          done,
          total,
          pct,
        };
      })
    : [];

  return (
    <div className="space-y-6">
      {/* Header + Local Persistence Controls */}
      <section className="neon-glass flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            Journey Progress Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Track milestones, continuity adaptations, and personal study reminders saved on your
            device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportSnapshot}
            className="neon-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-cyan-300" />
            <span>Export JSON</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="neon-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium hover:!border-rose-400/60 hover:!text-rose-200 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Journey</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-1.5">
              <span className="text-xs font-medium text-rose-200">Start fresh?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetJourney();
                }}
                className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-xs font-medium text-slate-300 hover:text-white"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Tabular Summary Strip */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="neon-glass neon-glass-interactive rounded-2xl p-5">
          <p className="text-xs text-slate-300">Roadmap Steps Completed</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-cyan-300">
            {completedStepsCount} / {totalStepsCount}
          </p>
          <p className="mt-1 text-xs text-cyan-200 font-mono-tabular">
            {completionPercent}% complete
          </p>
        </div>

        <div className="neon-glass neon-glass-interactive rounded-2xl p-5">
          <p className="text-xs text-slate-300">Preparation Checklist</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-blue-300">
            {completedChecklistCount} / {totalChecklistCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">Application fundamentals</p>
        </div>

        <div className="neon-glass neon-glass-interactive rounded-2xl p-5">
          <p className="text-xs text-slate-300">Obstacles Rerouted</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-fuchsia-300">
            {state.adaptations.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">Life Journey Continuity Engine</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Phase Progress + Continuity Adaptation History */}
        <div className="space-y-6 lg:col-span-7">
          <section className="neon-glass rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-base font-semibold text-white">
                Phase-by-Phase Progress
              </h2>
              {state.roadmap && (
                <button
                  type="button"
                  onClick={() => onNavigate("roadmap")}
                  className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                >
                  Open roadmap
                </button>
              )}
            </div>

            {phaseBreakdown.length > 0 ? (
              <div className="mt-4 space-y-5">
                {phaseBreakdown.map((phase) => (
                  <div key={phase.id}>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="font-medium text-white">{phase.label}</span>
                      <span className="font-mono-tabular text-xs text-cyan-300 whitespace-nowrap">
                        {phase.done}/{phase.total} ({phase.pct}%)
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">{phase.duration}</p>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 transition-all duration-300"
                        style={{ width: `${phase.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-300">No active roadmap yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigate("assistant")}
                  className="neon-btn-primary mt-3 inline-flex min-h-[42px] items-center rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  Create Your Roadmap with Voice AI
                </button>
              </div>
            )}
          </section>

          <section className="neon-glass rounded-2xl p-6">
            <div className="border-b border-white/10 pb-4">
              <h2 className="font-display text-base font-semibold text-white">
                Life Journey Continuity Adaptation Log
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Record of how LIFEWISE AI rerouted obstacles into achievable alternative steps.
              </p>
            </div>

            {state.adaptations.length > 0 ? (
              <div className="mt-4 divide-y divide-white/10">
                {state.adaptations.map((ev) => (
                  <article key={ev.id} className="py-4 first:pt-2 last:pb-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-medium text-fuchsia-300">
                        <GitBranch className="h-3.5 w-3.5" />
                        <span>{ev.rootCauseCategory}</span>
                      </span>
                      <span className="font-mono-tabular">{ev.timestamp}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-white">
                      Original step: {ev.originalStepTitle}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      <span className="font-medium text-slate-200">Difficulty reported:</span>{" "}
                      {ev.difficultyReported}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      <span className="font-medium text-slate-200">Adapted route:</span>{" "}
                      {ev.alternativeStrategy}
                    </p>
                    {ev.replacementTitles.length > 0 && (
                      <p className="mt-1.5 text-xs text-cyan-300">
                        New steps: {ev.replacementTitles.join(" · ")}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-300">No route adaptations recorded yet.</p>
                <p className="mt-1 text-xs text-slate-400">
                  Whenever a roadmap step feels hard, click “Can’t do this step?” on the Roadmap
                  page and LIFEWISE AI will build an alternative path here.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right: Personal Reminders Manager */}
        <section className="neon-glass rounded-2xl p-6 lg:col-span-5">
          <div className="border-b border-white/10 pb-4">
            <h2 className="font-display text-base font-semibold text-white">
              Personal Study &amp; Action Reminders
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Optional self-paced check-ins saved locally in your browser.
            </p>
          </div>

          <form onSubmit={handleCreateReminder} className="mt-4 space-y-3">
            <div>
              <label
                htmlFor="reminder-title"
                className="block text-xs font-medium text-slate-300"
              >
                Reminder task
              </label>
              <input
                id="reminder-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Practice 5 SQL queries or 10-min English intro"
                className="neon-input mt-1 min-h-[44px] w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="reminder-days"
                  className="block text-xs font-medium text-slate-300"
                >
                  Frequency
                </label>
                <select
                  id="reminder-days"
                  value={scheduleLabel}
                  onChange={(e) => setScheduleLabel(e.target.value)}
                  className="neon-input mt-1 min-h-[44px] w-full rounded-xl bg-[#090b1f] px-3 py-2 text-sm"
                >
                  <option value="Daily">Daily</option>
                  <option value="Mon, Wed, Fri">Mon, Wed, Fri</option>
                  <option value="Tue, Thu, Sat">Tue, Thu, Sat</option>
                  <option value="Weekends">Weekends</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="reminder-time"
                  className="block text-xs font-medium text-slate-300"
                >
                  Preferred time
                </label>
                <select
                  id="reminder-time"
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value)}
                  className="neon-input mt-1 min-h-[44px] w-full rounded-xl bg-[#090b1f] px-3 py-2 text-sm"
                >
                  <option value="07:30 AM">07:30 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="04:00 PM">04:00 PM</option>
                  <option value="07:00 PM">07:00 PM</option>
                  <option value="08:30 PM">08:30 PM</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={!title.trim()}
              className="neon-btn-primary inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              <span>Add Reminder</span>
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4">
            {state.reminders.length > 0 ? (
              <ul className="divide-y divide-white/10">
                {state.reminders.map((rem) => (
                  <li
                    key={rem.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleReminder(rem.id)}
                      className="flex min-h-[42px] min-w-0 flex-1 items-start gap-2.5 text-left"
                    >
                      <Bell
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          rem.enabled ? "text-cyan-300" : "text-slate-600"
                        }`}
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            rem.enabled
                              ? "text-white"
                              : "text-slate-500 line-through"
                          }`}
                        >
                          {rem.title}
                        </p>
                        <p className="text-xs text-slate-400">
                          {rem.scheduleLabel} ·{" "}
                          <span className="font-mono-tabular text-cyan-200">
                            {rem.timeOfDay}
                          </span>{" "}
                          · {rem.enabled ? "Active" : "Paused"}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteReminder(rem.id)}
                      aria-label={`Delete reminder ${rem.title}`}
                      className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-white/10 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-xs text-slate-400">
                No reminders added yet. Create a small daily or weekly study reminder above.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
