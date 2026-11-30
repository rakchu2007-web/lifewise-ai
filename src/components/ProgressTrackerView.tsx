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
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Journey Progress Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track milestones, continuity adaptations, and personal study reminders saved on your
            device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportSnapshot}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-red-300 hover:text-red-700 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Journey</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5">
              <span className="text-xs font-medium text-red-800">Start fresh?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetJourney();
                }}
                className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Tabular Summary Strip */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Roadmap Steps Completed</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-900">
            {completedStepsCount} / {totalStepsCount}
          </p>
          <p className="mt-1 text-xs text-teal-700 font-mono-tabular">
            {completionPercent}% complete
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Preparation Checklist</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-900">
            {completedChecklistCount} / {totalChecklistCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Application fundamentals</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs text-slate-500">Obstacles Rerouted</p>
          <p className="mt-2 font-mono-tabular text-2xl font-semibold text-slate-900">
            {state.adaptations.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Life Journey Continuity Engine</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Phase Progress + Continuity Adaptation History */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Phase-by-Phase Progress
              </h2>
              {state.roadmap && (
                <button
                  type="button"
                  onClick={() => onNavigate("roadmap")}
                  className="text-xs font-medium text-teal-700 hover:text-teal-800"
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
                      <span className="font-medium text-slate-900">{phase.label}</span>
                      <span className="font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                        {phase.done}/{phase.total} ({phase.pct}%)
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{phase.duration}</p>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-teal-700 transition-all duration-300"
                        style={{ width: `${phase.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600">No active roadmap yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigate("assistant")}
                  className="mt-3 inline-flex min-h-[40px] items-center rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  Create Your Roadmap with Voice AI
                </button>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Life Journey Continuity Adaptation Log
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Record of how LIFEWISE AI rerouted obstacles into achievable alternative steps.
              </p>
            </div>

            {state.adaptations.length > 0 ? (
              <div className="mt-4 divide-y divide-slate-100">
                {state.adaptations.map((ev) => (
                  <article key={ev.id} className="py-4 first:pt-2 last:pb-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5 font-medium text-teal-800">
                        <GitBranch className="h-3.5 w-3.5" />
                        <span>{ev.rootCauseCategory}</span>
                      </span>
                      <span className="font-mono-tabular">{ev.timestamp}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-slate-900">
                      Original step: {ev.originalStepTitle}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      <span className="font-medium text-slate-700">Difficulty reported:</span>{" "}
                      {ev.difficultyReported}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      <span className="font-medium text-slate-700">Adapted route:</span>{" "}
                      {ev.alternativeStrategy}
                    </p>
                    {ev.replacementTitles.length > 0 && (
                      <p className="mt-1.5 text-xs text-teal-800">
                        New steps: {ev.replacementTitles.join(" · ")}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600">No route adaptations recorded yet.</p>
                <p className="mt-1 text-xs text-slate-500">
                  Whenever a roadmap step feels hard, click “Can’t do this step?” on the Roadmap
                  page and LIFEWISE AI will build an alternative path here.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right: Personal Reminders Manager */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Personal Study &amp; Action Reminders
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Optional self-paced check-ins saved locally in your browser.
            </p>
          </div>

          <form onSubmit={handleCreateReminder} className="mt-4 space-y-3">
            <div>
              <label
                htmlFor="reminder-title"
                className="block text-xs font-medium text-slate-700"
              >
                Reminder task
              </label>
              <input
                id="reminder-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Practice 5 SQL queries or 10-min English intro"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="reminder-days"
                  className="block text-xs font-medium text-slate-700"
                >
                  Frequency
                </label>
                <select
                  id="reminder-days"
                  value={scheduleLabel}
                  onChange={(e) => setScheduleLabel(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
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
                  className="block text-xs font-medium text-slate-700"
                >
                  Preferred time
                </label>
                <select
                  id="reminder-time"
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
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
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              <span>Add Reminder</span>
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4">
            {state.reminders.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {state.reminders.map((rem) => (
                  <li
                    key={rem.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleReminder(rem.id)}
                      className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                    >
                      <Bell
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          rem.enabled ? "text-teal-700" : "text-slate-300"
                        }`}
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            rem.enabled
                              ? "text-slate-900"
                              : "text-slate-400 line-through"
                          }`}
                        >
                          {rem.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {rem.scheduleLabel} ·{" "}
                          <span className="font-mono-tabular">{rem.timeOfDay}</span> ·{" "}
                          {rem.enabled ? "Active" : "Paused"}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteReminder(rem.id)}
                      aria-label={`Delete reminder ${rem.title}`}
                      className="flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-xs text-slate-500">
                No reminders added yet. Create a small daily or weekly study reminder above.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
