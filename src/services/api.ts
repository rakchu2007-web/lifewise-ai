import type {
  AssistantTurnResponse,
  CareerRoadmap,
  LanguageCode,
  RerouteProposal,
  RoadmapStep,
  UserProfile,
} from "../types/journey";

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.error === "string"
        ? data.error
        : `Request failed with status ${response.status}. Please try again.`;
    throw new Error(message);
  }
  return data as T;
}

export async function sendAssistantTurn(params: {
  language: LanguageCode;
  userMessage: string;
  history: Array<{ role: "user" | "assistant"; text: string }>;
  profile: UserProfile;
  roadmapSummary?: string;
  pendingSteps?: Array<{ id: string; title: string }>;
}): Promise<AssistantTurnResponse> {
  return postJson<AssistantTurnResponse>("/api/assistant/turn", params);
}

interface RawGeneratedRoadmap {
  title: string;
  targetRole: string;
  summary: string;
  estimatedDuration: string;
  nextRecommendedAction: string;
  spokenIntro: string;
  phases: Array<{
    id: string;
    phaseNumber: number;
    title: string;
    duration: string;
    goal: string;
    steps: Array<{
      id: string;
      title: string;
      description: string;
      timeline: string;
      effortHours: string;
      skills: string[];
      sampleResources: Array<{
        title: string;
        provider: string;
        costType: string;
        format: string;
      }>;
      verificationTip: string;
    }>;
  }>;
  opportunityCategories: Array<{
    id: string;
    category: string;
    typicalRoles: string[];
    entrySkills: string[];
    whereToLook: string;
    sampleGuidanceNote: string;
  }>;
  preparationChecklist: Array<{
    id: string;
    group: string;
    task: string;
    tip: string;
  }>;
}

export async function generatePersonalizedRoadmap(params: {
  language: LanguageCode;
  profile: UserProfile;
  conversationSummary: string;
}): Promise<{ roadmap: CareerRoadmap; spokenIntro: string }> {
  const raw = await postJson<RawGeneratedRoadmap>("/api/roadmap/generate", params);
  const now = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const roadmap: CareerRoadmap = {
    id: `rm-${Date.now()}`,
    title: raw.title,
    targetRole: raw.targetRole,
    summary: raw.summary,
    estimatedDuration: raw.estimatedDuration,
    nextRecommendedAction: raw.nextRecommendedAction,
    createdAt: now,
    updatedAt: now,
    approvedByUser: false,
    phases: (raw.phases || []).map((phase, pIdx) => ({
      ...phase,
      id: phase.id || `phase-${pIdx + 1}`,
      phaseNumber: phase.phaseNumber || pIdx + 1,
      steps: (phase.steps || []).map((step, sIdx) => ({
        ...step,
        id: step.id || `step-${pIdx + 1}-${sIdx + 1}-${Date.now()}`,
        status: pIdx === 0 && sIdx === 0 ? "in_progress" : "pending",
      })),
    })),
    opportunityCategories: (raw.opportunityCategories || []).map((opp, idx) => ({
      ...opp,
      id: opp.id || `opp-${idx + 1}`,
    })),
    preparationChecklist: (raw.preparationChecklist || []).map((chk, idx) => ({
      ...chk,
      id: chk.id || `chk-${idx + 1}`,
      completed: false,
    })),
  };

  return { roadmap, spokenIntro: raw.spokenIntro || raw.summary };
}

export async function requestContinuityReroute(params: {
  language: LanguageCode;
  profile: UserProfile;
  roadmapTitle: string;
  blockedStep: RoadmapStep;
  difficultyDescription: string;
  completedStepTitles: string[];
}): Promise<RerouteProposal> {
  return postJson<RerouteProposal>("/api/continuity/reroute", {
    language: params.language,
    profile: params.profile,
    roadmapTitle: params.roadmapTitle,
    blockedStep: {
      id: params.blockedStep.id,
      title: params.blockedStep.title,
      description: params.blockedStep.description,
      timeline: params.blockedStep.timeline,
    },
    difficultyDescription: params.difficultyDescription,
    completedStepTitles: params.completedStepTitles,
  });
}
