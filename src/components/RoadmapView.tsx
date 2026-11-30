import { useEffect, useState } from "react";
import {
  AlertCircle,
  BellPlus,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  GitBranch,
  Loader2,
  Mic,
  Volume2,
  X,
} from "lucide-react";
import { SAMPLE_JOURNEYS } from "../data/sampleJourneys";
import { requestContinuityReroute } from "../services/api";
import type {
  AppSection,
  JourneyState,
  ReminderItem,
  RerouteProposal,
  RoadmapStep,
  StepStatus,
} from "../types/journey";

interface RoadmapViewProps {
  state: JourneyState;
  completedStepsCount: number;
  totalStepsCount: number;
  completionPercent: number;
  initialRerouteStepId: string | null;
  onClearInitialRerouteStep: () => void;
  onApproveRoadmap: () => void;
  onUpdateStepStatus: (stepId: string, status: StepStatus) => void;
  onApplyReroute: (
    blockedStep: RoadmapStep,
    difficulty: string,
    proposal: RerouteProposal
  ) => void;
  onAddReminder: (reminder: Omit<ReminderItem, "id" | "enabled">) => void;
  onNavigate: (section: AppSection) => void;
  onLoadSample: (sampleId: string) => void;
}

const COMMON_OBSTACLES = [
  "I don't have a personal laptop at home",
  "Paid courses or software are too expensive",
  "My college exams are coming up and I have very little time",
  "I feel nervous speaking English or presenting",
  "The technical concepts feel too fast or confusing",
];

export function RoadmapView({
  state,
  completedStepsCount,
  totalStepsCount,
  completionPercent,
  initialRerouteStepId,
  onClearInitialRerouteStep,
  onApproveRoadmap,
  onUpdateStepStatus,
  onApplyReroute,
  onAddReminder,
  onNavigate,
  onLoadSample,
}: RoadmapViewProps) {
  const [rerouteStep, setRerouteStep] = useState<RoadmapStep | null>(null);
  const [difficultyText, setDifficultyText] = useState("");
  const [isRerouting, setIsRerouting] = useState(false);
  const [rerouteError, setRerouteError] = useState<string | null>(null);
  const [proposal, setProposal] = useState<RerouteProposal | null>(null);
  const [reminderSavedStepId, setReminderSavedStepId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "completed">("all");

  useEffect(() => {
    if (!initialRerouteStepId || !state.roadmap) return;
    const found = state.roadmap.phases
      .flatMap((p) => p.steps)
      .find((s) => s.id === initialRerouteStepId);
    if (found) {
      setRerouteStep(found);
      setProposal(null);
      setRerouteError(null);
    }
    onClearInitialRerouteStep();
  }, [initialRerouteStepId, state.roadmap, onClearInitialRerouteStep]);

  const handleRequestAlternative = async () => {
    if (!rerouteStep || !state.roadmap || !difficultyText.trim()) return;
    setIsRerouting(true);
    setRerouteError(null);

    try {
      const completedTitles = state.roadmap.phases
        .flatMap((p) => p.steps)
        .filter((s) => s.status === "completed")
        .map((s) => s.title);

      const res = await requestContinuityReroute({
        language: state.language,
        profile: state.profile,
        roadmapTitle: state.roadmap.title,
        blockedStep: rerouteStep,
        difficultyDescription: difficultyText.trim(),
        completedStepTitles: completedTitles,
      });
      setProposal(res);
    } catch (err) {
      setRerouteError(
        err instanceof Error
          ? err.message
          : "Unable to generate an alternative route right now."
      );
    } finally {
      setIsRerouting(false);
    }
  };

  const handleConfirmAlternative = () => {
    if (!rerouteStep || !proposal) return;
    onApplyReroute(rerouteStep, difficultyText.trim(), proposal);
    setRerouteStep(null);
    setDifficultyText("");
    setProposal(null);
  };

  const handleQuickAddReminder = (step: RoadmapStep) => {
    onAddReminder({
      title: step.title,
      scheduleLabel: "Mon, Wed, Fri",
      timeOfDay: "07:00 PM",
      stepId: step.id,
    });
    setReminderSavedStepId(step.id);
    setTimeout(() => {
      setReminderSavedStepId((current) => (current === step.id ? null : current));
    }, 2500);
  };

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.96;
    window.speechSynthesis.speak(u);
  };

  if (!state.roadmap) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center sm:p-12">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Your personalized career roadmap will appear here
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
          Start a short voice or text conversation with LIFEWISE AI about your degree, goals, and
          current difficulties. We will build a realistic step-by-step plan tailored to your life.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate("assistant")}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Mic className="h-4 w-4" />
            <span>Talk to LIFEWISE AI</span>
          </button>
          <button
            type="button"
            onClick={() => onLoadSample(SAMPLE_JOURNEYS[0].id)}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <span>Preview Sample Student Roadmap</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Roadmap Header & Approval Strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-teal-700">
              Target Role · {state.roadmap.targetRole} · {state.roadmap.estimatedDuration}
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900">
              {state.roadmap.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {state.roadmap.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!state.roadmap.approvedByUser ? (
              <button
                type="button"
                onClick={onApproveRoadmap}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 whitespace-nowrap"
              >
                <Check className="h-4 w-4" />
                <span>Approve &amp; Save Plan</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800">
                <CheckCircle2 className="h-4 w-4 text-teal-700" />
                <span>Saved locally · Updated {state.roadmap.updatedAt}</span>
              </span>
            )}
          </div>
        </div>

        {/* Progress Bar + Segmented Filter */}
        <div className="mt-6 flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
          <div className="flex-1 max-w-md">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">Overall Roadmap Progress</span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {completedStepsCount}/{totalStepsCount} steps ({completionPercent}%)
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-700 transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          <div className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 sm:self-auto">
            {(
              [
                { id: "all", label: "All Steps" },
                { id: "pending", label: "Remaining" },
                { id: "completed", label: "Completed" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Note: Learning resources listed below are sample guidance recommendations. Never pay
          unofficial placement fees; verify official portals directly.
        </p>
      </section>

      {/* Phases & Steps */}
      <div className="space-y-6">
        {state.roadmap.phases.map((phase) => {
          const visibleSteps = phase.steps.filter((s) => {
            if (statusFilter === "completed") return s.status === "completed";
            if (statusFilter === "pending") return s.status !== "completed";
            return true;
          });

          if (visibleSteps.length === 0) return null;

          return (
            <section
              key={phase.id}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-baseline">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    0{phase.phaseNumber}. {phase.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600">{phase.goal}</p>
                </div>
                <span className="font-mono-tabular text-xs font-medium text-slate-500 whitespace-nowrap">
                  {phase.duration}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {visibleSteps.map((step) => {
                  const isDone = step.status === "completed";
                  const isInProgress = step.status === "in_progress";
                  return (
                    <article key={step.id} className="py-5 first:pt-4 last:pb-1">
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                        <div className="flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStepStatus(
                                step.id,
                                isDone ? "pending" : "completed"
                              )
                            }
                            aria-label={
                              isDone
                                ? `Mark "${step.title}" as not completed`
                                : `Mark "${step.title}" as completed`
                            }
                            className="mt-0.5 flex min-h-[40px] min-w-[40px] -ml-2 -mt-1.5 items-center justify-center rounded-lg text-slate-400 transition-colors hover:text-teal-700"
                          >
                            {isDone ? (
                              <CheckCircle2 className="h-5 w-5 text-teal-700" />
                            ) : isInProgress ? (
                              <Clock className="h-5 w-5 text-amber-600" />
                            ) : (
                              <Circle className="h-5 w-5" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-mono-tabular">{step.timeline}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">{step.effortHours}</span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  isDone
                                    ? "font-medium text-teal-700"
                                    : isInProgress
                                    ? "font-medium text-amber-700"
                                    : "text-slate-500"
                                }
                              >
                                {isDone
                                  ? `Completed${step.completedAt ? ` (${step.completedAt})` : ""}`
                                  : isInProgress
                                  ? "In Progress"
                                  : "Upcoming"}
                              </span>
                              {step.adaptationNote && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-medium text-teal-800">
                                    {step.adaptationNote}
                                  </span>
                                </>
                              )}
                            </div>

                            <h3
                              className={`mt-1 font-display text-base font-semibold ${
                                isDone
                                  ? "text-slate-400 line-through"
                                  : "text-slate-900"
                              }`}
                            >
                              {step.title}
                            </h3>

                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                              {step.description}
                            </p>

                            {step.skills.length > 0 && (
                              <p className="mt-2.5 text-xs text-slate-500">
                                <span className="font-medium text-slate-700">Skills:</span>{" "}
                                {step.skills.join(" · ")}
                              </p>
                            )}

                            {step.sampleResources.length > 0 && (
                              <div className="mt-2.5 space-y-1">
                                <p className="text-xs font-medium text-slate-700">
                                  Sample Learning Resources:
                                </p>
                                {step.sampleResources.map((res, rIdx) => (
                                  <p key={rIdx} className="text-xs text-slate-600">
                                    {res.title} — {res.provider} ({res.costType} · {res.format})
                                  </p>
                                ))}
                              </div>
                            )}

                            <p className="mt-2.5 text-xs text-slate-500">
                              <span className="font-medium text-slate-700">Check your progress:</span>{" "}
                              {step.verificationTip}
                            </p>
                          </div>
                        </div>

                        {/* Step Action Controls */}
                        <div className="flex flex-wrap items-center gap-2 pl-9 lg:flex-col lg:items-end lg:pl-0 shrink-0">
                          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                            <button
                              type="button"
                              onClick={() => onUpdateStepStatus(step.id, "in_progress")}
                              className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                                isInProgress
                                  ? "bg-white text-slate-900 shadow-xs"
                                  : "text-slate-600 hover:text-slate-900"
                              }`}
                            >
                              In Progress
                            </button>
                            <button
                              type="button"
                              onClick={() => onUpdateStepStatus(step.id, "completed")}
                              className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                                isDone
                                  ? "bg-teal-700 text-white"
                                  : "text-slate-600 hover:text-slate-900"
                              }`}
                            >
                              Done
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {!isDone && (
                              <button
                                type="button"
                                onClick={() => {
                                  setRerouteStep(step);
                                  setDifficultyText("");
                                  setProposal(null);
                                  setRerouteError(null);
                                }}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-teal-700 hover:text-teal-800 whitespace-nowrap"
                              >
                                <GitBranch className="h-3.5 w-3.5" />
                                <span>Can’t do this step?</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleQuickAddReminder(step)}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                            >
                              <BellPlus className="h-3.5 w-3.5 text-teal-700" />
                              <span>
                                {reminderSavedStepId === step.id
                                  ? "Reminder added"
                                  : "Remind me"}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Life Journey Continuity Engine — Adaptive Alternative Route Modal */}
      {rerouteStep && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reroute-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-medium text-teal-700">
                  Life Journey Continuity Engine · Adaptive Rerouting
                </p>
                <h2
                  id="reroute-modal-title"
                  className="mt-1 font-display text-lg font-semibold text-slate-900"
                >
                  Find an alternative route for this step
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setRerouteStep(null)}
                aria-label="Close modal"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-[#F7F8FA] p-4">
              <p className="text-xs font-medium text-slate-500">Current Step</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {rerouteStep.title}
              </p>
              <p className="mt-1 text-xs text-slate-600">{rerouteStep.description}</p>
            </div>

            {!proposal ? (
              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="difficulty-input"
                    className="block text-sm font-medium text-slate-900"
                  >
                    What is making this step hard right now?
                  </label>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Tap a common difficulty or describe yours in English, Tamil, Hindi, Tanglish, or
                    Hinglish.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {COMMON_OBSTACLES.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setDifficultyText(item)}
                        className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs text-left transition-colors ${
                          difficultyText === item
                            ? "border-teal-700 bg-teal-50 text-teal-800"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <textarea
                    id="difficulty-input"
                    value={difficultyText}
                    onChange={(e) => setDifficultyText(e.target.value)}
                    rows={3}
                    placeholder="Example: I don't have a laptop at home, or paid courses are too costly..."
                    className="mt-3 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                </div>

                {rerouteError && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{rerouteError}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setRerouteStep(null)}
                    className="min-h-[42px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!difficultyText.trim() || isRerouting}
                    onClick={() => void handleRequestAlternative()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                  >
                    {isRerouting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Finding Alternative Route...</span>
                      </>
                    ) : (
                      <>
                        <GitBranch className="h-4 w-4" />
                        <span>Suggest Alternative Route</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-teal-800">
                        Root Obstacle Identified · {proposal.rootCauseCategory}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-900">
                        {proposal.empathyMessage}
                      </p>
                      <p className="mt-2 text-xs text-slate-700">
                        <span className="font-semibold">Adapted Strategy:</span>{" "}
                        {proposal.alternativeStrategy}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(proposal.spokenSummary || proposal.empathyMessage)}
                      aria-label="Listen to alternative route explanation"
                      className="flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-lg border border-teal-200 bg-white text-teal-800 hover:bg-teal-50"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Proposed Replacement Steps ({proposal.replacementSteps.length})
                  </p>
                  {proposal.replacementSteps.map((rs, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <p className="text-xs text-slate-500 font-mono-tabular">
                        Step {idx + 1} · {rs.timeline} · {rs.effortHours}
                      </p>
                      <p className="mt-1 font-display text-sm font-semibold text-slate-900">
                        {rs.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {rs.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setProposal(null)}
                    className="min-h-[42px] rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Try Different Difficulty
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmAlternative}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                  >
                    <Check className="h-4 w-4" />
                    <span>Approve &amp; Update My Roadmap</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
