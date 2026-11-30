import { useCallback, useEffect, useState } from "react";
import { getLanguageConfig } from "../data/languages";
import { SAMPLE_JOURNEYS } from "../data/sampleJourneys";
import { DEFAULT_PREPARATION_CHECKLIST } from "../data/sampleOpportunities";
import type {
  AdaptationEvent,
  CareerRoadmap,
  ChatMessage,
  JourneyState,
  LanguageCode,
  ReminderItem,
  RerouteProposal,
  RoadmapStep,
  StepStatus,
  UserProfile,
} from "../types/journey";

const STORAGE_KEY = "lifewise_ai_journey_v1";

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function createWelcomeMessage(language: LanguageCode): ChatMessage {
  const cfg = getLanguageConfig(language);
  return {
    id: `welcome-${Date.now()}`,
    role: "assistant",
    text: cfg.welcomeGreeting,
    spokenText: cfg.welcomeGreeting,
    timestamp: nowTimeLabel(),
    suggestedQuickReplies: cfg.sampleVoicePrompts.slice(0, 2),
  };
}

function createInitialState(language: LanguageCode = "en", hasSelectedLanguage = false): JourneyState {
  return {
    hasSelectedLanguage,
    language,
    activeSampleId: null,
    profile: {
      name: "",
      educationLevel: "",
      degreeOrField: "",
      careerInterest: "",
      difficulties: [],
      locationOrContext: "",
      weeklyHours: "",
    },
    messages: [createWelcomeMessage(language)],
    readyForRoadmap: false,
    roadmap: null,
    adaptations: [],
    reminders: [],
    lastSavedAt: new Date().toISOString(),
  };
}

function loadStoredState(): JourneyState {
  if (typeof window === "undefined") return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as JourneyState;
    if (!parsed || typeof parsed !== "object" || !parsed.language) {
      return createInitialState();
    }
    return {
      ...createInitialState(parsed.language, Boolean(parsed.hasSelectedLanguage)),
      ...parsed,
    };
  } catch {
    return createInitialState();
  }
}

export function useJourneyStore() {
  const [state, setState] = useState<JourneyState>(() => loadStoredState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const selectLanguage = useCallback((language: LanguageCode, resetMessagesIfEmpty = false) => {
    setState((prev) => {
      const onlyWelcome = prev.messages.length <= 1 && !prev.roadmap;
      return {
        ...prev,
        hasSelectedLanguage: true,
        language,
        messages:
          resetMessagesIfEmpty || onlyWelcome
            ? [createWelcomeMessage(language)]
            : prev.messages,
        lastSavedAt: new Date().toISOString(),
      };
    });
  }, []);

  const reopenLanguageScreen = useCallback(() => {
    setState((prev) => ({ ...prev, hasSelectedLanguage: false }));
  }, []);

  const loadSampleJourney = useCallback((sampleId: string) => {
    const preset = SAMPLE_JOURNEYS.find((s) => s.id === sampleId);
    if (!preset) return;
    setState({
      ...preset.state,
      hasSelectedLanguage: true,
      lastSavedAt: new Date().toISOString(),
    });
  }, []);

  const startFreshJourney = useCallback((language?: LanguageCode) => {
    setState((prev) => createInitialState(language || prev.language, true));
  }, []);

  const appendMessage = useCallback((message: ChatMessage) => {
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, message],
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  const mergeProfile = useCallback(
    (
      extracted?: {
        name?: string;
        educationLevel?: string;
        degreeOrField?: string;
        careerInterest?: string;
        locationOrContext?: string;
        weeklyHours?: string;
        detectedLanguage?: string;
        newDifficulties?: string[];
      },
      readyForRoadmap?: boolean
    ) => {
      setState((prev) => {
        const nextProfile: UserProfile = { ...prev.profile };
        if (extracted) {
          if (extracted.name?.trim()) nextProfile.name = extracted.name.trim();
          if (extracted.educationLevel?.trim())
            nextProfile.educationLevel = extracted.educationLevel.trim();
          if (extracted.degreeOrField?.trim())
            nextProfile.degreeOrField = extracted.degreeOrField.trim();
          if (extracted.careerInterest?.trim())
            nextProfile.careerInterest = extracted.careerInterest.trim();
          if (extracted.locationOrContext?.trim())
            nextProfile.locationOrContext = extracted.locationOrContext.trim();
          if (extracted.weeklyHours?.trim())
            nextProfile.weeklyHours = extracted.weeklyHours.trim();
          if (extracted.detectedLanguage?.trim())
            nextProfile.detectedLanguage = extracted.detectedLanguage.trim();
          if (Array.isArray(extracted.newDifficulties) && extracted.newDifficulties.length > 0) {
            const existingLower = new Set(
              nextProfile.difficulties.map((d) => d.toLowerCase())
            );
            const merged = [...nextProfile.difficulties];
            for (const item of extracted.newDifficulties) {
              const trimmed = item.trim();
              if (trimmed && !existingLower.has(trimmed.toLowerCase())) {
                merged.push(trimmed);
                existingLower.add(trimmed.toLowerCase());
              }
            }
            nextProfile.difficulties = merged;
          }
        }
        return {
          ...prev,
          profile: nextProfile,
          readyForRoadmap:
            typeof readyForRoadmap === "boolean"
              ? prev.readyForRoadmap || readyForRoadmap
              : prev.readyForRoadmap,
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const setRoadmap = useCallback((roadmap: CareerRoadmap) => {
    setState((prev) => ({
      ...prev,
      roadmap,
      readyForRoadmap: true,
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  const approveRoadmap = useCallback(() => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          approvedByUser: true,
          updatedAt: new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        },
        lastSavedAt: new Date().toISOString(),
      };
    });
  }, []);

  const updateStepStatus = useCallback((stepId: string, status: StepStatus) => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      const phases = prev.roadmap.phases.map((phase) => ({
        ...phase,
        steps: phase.steps.map((step) =>
          step.id === stepId
            ? {
                ...step,
                status,
                completedAt:
                  status === "completed"
                    ? new Date().toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })
                    : undefined,
              }
            : step
        ),
      }));

      // Compute next pending or in-progress step for Continuity Engine
      const allSteps = phases.flatMap((p) => p.steps);
      const nextStep =
        allSteps.find((s) => s.status === "in_progress") ||
        allSteps.find((s) => s.status === "pending");

      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          phases,
          nextRecommendedAction: nextStep
            ? `${nextStep.title} (${nextStep.timeline})`
            : "All current roadmap steps completed! Ready to plan your next career milestone.",
          updatedAt: new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        },
        lastSavedAt: new Date().toISOString(),
      };
    });
  }, []);

  const applyRerouteProposal = useCallback(
    (
      blockedStep: RoadmapStep,
      difficultyReported: string,
      proposal: RerouteProposal
    ) => {
      setState((prev) => {
        if (!prev.roadmap) return prev;

        const adaptedSteps: RoadmapStep[] = proposal.replacementSteps.map(
          (rs, index) => ({
            ...rs,
            id: `adapted-${Date.now()}-${index}`,
            status: index === 0 ? "in_progress" : "pending",
            adaptedFromTitle: blockedStep.title,
            adaptationNote: `Adapted for: ${proposal.rootCauseCategory}`,
          })
        );

        const phases = prev.roadmap.phases.map((phase) => {
          const idx = phase.steps.findIndex((s) => s.id === blockedStep.id);
          if (idx === -1) return phase;
          const updatedSteps = [...phase.steps];
          updatedSteps.splice(idx, 1, ...adaptedSteps);
          return { ...phase, steps: updatedSteps };
        });

        const event: AdaptationEvent = {
          id: `adp-${Date.now()}`,
          timestamp: new Date().toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          }),
          originalStepTitle: blockedStep.title,
          difficultyReported,
          rootCauseCategory: proposal.rootCauseCategory,
          alternativeStrategy: proposal.alternativeStrategy,
          replacementTitles: adaptedSteps.map((s) => s.title),
        };

        const existingLower = new Set(
          prev.profile.difficulties.map((d) => d.toLowerCase())
        );
        const updatedDifficulties = existingLower.has(
          difficultyReported.toLowerCase()
        )
          ? prev.profile.difficulties
          : [...prev.profile.difficulties, difficultyReported];

        return {
          ...prev,
          profile: {
            ...prev.profile,
            difficulties: updatedDifficulties,
          },
          roadmap: {
            ...prev.roadmap,
            phases,
            nextRecommendedAction: adaptedSteps[0]
              ? `${adaptedSteps[0].title} (${adaptedSteps[0].timeline})`
              : prev.roadmap.nextRecommendedAction,
            updatedAt: new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
          },
          adaptations: [event, ...prev.adaptations],
          lastSavedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const toggleChecklistItem = useCallback((itemId: string) => {
    setState((prev) => {
      if (prev.roadmap) {
        return {
          ...prev,
          roadmap: {
            ...prev.roadmap,
            preparationChecklist: prev.roadmap.preparationChecklist.map((item) =>
              item.id === itemId ? { ...item, completed: !item.completed } : item
            ),
          },
          lastSavedAt: new Date().toISOString(),
        };
      }
      // If no roadmap yet, no-op handled in Opportunity view local checklist
      return prev;
    });
  }, []);

  const addReminder = useCallback(
    (reminder: Omit<ReminderItem, "id" | "enabled">) => {
      setState((prev) => ({
        ...prev,
        reminders: [
          {
            ...reminder,
            id: `rem-${Date.now()}`,
            enabled: true,
          },
          ...prev.reminders,
        ],
        lastSavedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const toggleReminder = useCallback((reminderId: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === reminderId ? { ...r, enabled: !r.enabled } : r
      ),
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  const deleteReminder = useCallback((reminderId: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== reminderId),
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  // Computed metrics for Continuity Engine
  const allSteps = state.roadmap
    ? state.roadmap.phases.flatMap((p) => p.steps)
    : [];
  const completedStepsCount = allSteps.filter(
    (s) => s.status === "completed"
  ).length;
  const totalStepsCount = allSteps.length;
  const completionPercent =
    totalStepsCount > 0
      ? Math.round((completedStepsCount / totalStepsCount) * 100)
      : 0;

  const checklist =
    state.roadmap?.preparationChecklist || DEFAULT_PREPARATION_CHECKLIST;
  const completedChecklistCount = checklist.filter((c) => c.completed).length;

  return {
    state,
    allSteps,
    completedStepsCount,
    totalStepsCount,
    completionPercent,
    checklist,
    completedChecklistCount,
    selectLanguage,
    reopenLanguageScreen,
    loadSampleJourney,
    startFreshJourney,
    appendMessage,
    mergeProfile,
    setRoadmap,
    approveRoadmap,
    updateStepStatus,
    applyRerouteProposal,
    toggleChecklistItem,
    addReminder,
    toggleReminder,
    deleteReminder,
  };
}
