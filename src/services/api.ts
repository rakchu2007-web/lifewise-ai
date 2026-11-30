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

function compactProfile(profile: UserProfile): Partial<UserProfile> {
  const out: Partial<UserProfile> = {};
  if (profile.name?.trim()) out.name = profile.name.trim();
  if (profile.educationLevel?.trim()) out.educationLevel = profile.educationLevel.trim();
  if (profile.degreeOrField?.trim()) out.degreeOrField = profile.degreeOrField.trim();
  if (profile.careerInterest?.trim()) out.careerInterest = profile.careerInterest.trim();
  if (profile.locationOrContext?.trim()) out.locationOrContext = profile.locationOrContext.trim();
  if (profile.weeklyHours?.trim()) out.weeklyHours = profile.weeklyHours.trim();
  if (Array.isArray(profile.difficulties) && profile.difficulties.length > 0) {
    out.difficulties = profile.difficulties.slice(-4);
  }
  return out;
}

export async function streamAssistantTurn(
  params: {
    language: LanguageCode;
    userMessage: string;
    history: Array<{ role: "user" | "assistant"; text: string }>;
    profile: UserProfile;
    roadmapSummary?: string;
    pendingSteps?: Array<{ id: string; title: string }>;
  },
  callbacks: {
    onDelta: (chunkText: string) => void;
  },
  signal?: AbortSignal
): Promise<AssistantTurnResponse> {
  const payload = {
    language: params.language,
    userMessage: params.userMessage,
    history: params.history.slice(-4),
    profile: compactProfile(params.profile),
    roadmapSummary: params.roadmapSummary,
    pendingSteps: params.pendingSteps?.slice(0, 5),
  };

  const response = await fetch("/api/assistant/turn-stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(
      typeof errData?.error === "string"
        ? errData.error
        : `Request failed with status ${response.status}. Please retry.`
    );
  }

  if (!response.body) {
    throw new Error("Streaming response was unavailable. Please retry.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let sseBuffer = "";
  let finalResult: AssistantTurnResponse | null = null;
  let accumulatedReply = "";

  const processBlock = (block: string) => {
    const lines = block.split("\n");
    let eventName = "message";
    const dataLines: string[] = [];
    for (const line of lines) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (dataLines.length === 0) return;
    const rawData = dataLines.join("\n");
    const parsed = JSON.parse(rawData);

    if (eventName === "delta" && typeof parsed?.text === "string") {
      accumulatedReply += parsed.text;
      callbacks.onDelta(parsed.text);
    } else if (eventName === "done") {
      finalResult = parsed as AssistantTurnResponse;
    } else if (eventName === "error") {
      throw new Error(
        typeof parsed?.error === "string"
          ? parsed.error
          : "LIFEWISE AI encountered an error while generating a response."
      );
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    sseBuffer += decoder.decode(value, { stream: true });

    let sepIdx = sseBuffer.indexOf("\n\n");
    while (sepIdx !== -1) {
      const block = sseBuffer.slice(0, sepIdx).trim();
      sseBuffer = sseBuffer.slice(sepIdx + 2);
      if (block) {
        processBlock(block);
      }
      sepIdx = sseBuffer.indexOf("\n\n");
    }
  }

  if (sseBuffer.trim()) {
    processBlock(sseBuffer.trim());
  }

  if (finalResult) {
    return finalResult;
  }

  const trimmed = accumulatedReply.trim();
  if (!trimmed) {
    throw new Error("No response received from LIFEWISE AI. Please retry.");
  }
  return {
    reply: trimmed,
    spokenSummary: trimmed,
    needsClarification: false,
    readyForRoadmap: false,
    suggestedQuickReplies: [],
  };
}

export async function sendAssistantTurn(params: {
  language: LanguageCode;
  userMessage: string;
  history: Array<{ role: "user" | "assistant"; text: string }>;
  profile: UserProfile;
  roadmapSummary?: string;
  pendingSteps?: Array<{ id: string; title: string }>;
}): Promise<AssistantTurnResponse> {
  return postJson<AssistantTurnResponse>("/api/assistant/turn", {
    ...params,
    history: params.history.slice(-4),
    profile: compactProfile(params.profile),
    pendingSteps: params.pendingSteps?.slice(0, 5),
  });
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
