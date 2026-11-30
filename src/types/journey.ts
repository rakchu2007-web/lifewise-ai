export type LanguageCode = "en" | "ta" | "hi" | "tanglish" | "hinglish";

export type AppSection =
  | "dashboard"
  | "assistant"
  | "roadmap"
  | "opportunities"
  | "progress";

export type StepStatus = "pending" | "in_progress" | "completed" | "rerouted";

export interface SampleResource {
  title: string;
  provider: string;
  costType: string;
  format: string;
}

export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
  timeline: string;
  effortHours: string;
  skills: string[];
  sampleResources: SampleResource[];
  verificationTip: string;
  status: StepStatus;
  completedAt?: string;
  adaptedFromTitle?: string;
  adaptationNote?: string;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  duration: string;
  goal: string;
  steps: RoadmapStep[];
}

export interface OpportunityCategory {
  id: string;
  category: string;
  typicalRoles: string[];
  entrySkills: string[];
  whereToLook: string;
  sampleGuidanceNote: string;
}

export interface ChecklistItem {
  id: string;
  group: string;
  task: string;
  tip: string;
  completed: boolean;
}

export interface CareerRoadmap {
  id: string;
  title: string;
  targetRole: string;
  summary: string;
  estimatedDuration: string;
  nextRecommendedAction: string;
  createdAt: string;
  updatedAt: string;
  approvedByUser: boolean;
  phases: RoadmapPhase[];
  opportunityCategories: OpportunityCategory[];
  preparationChecklist: ChecklistItem[];
}

export interface UserProfile {
  name: string;
  educationLevel: string;
  degreeOrField: string;
  careerInterest: string;
  difficulties: string[];
  locationOrContext: string;
  weeklyHours: string;
  detectedLanguage?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  spokenText?: string;
  timestamp: string;
  inputMode?: "voice" | "text";
  confidence?: number;
  needsClarification?: boolean;
  suggestedQuickReplies?: string[];
  detectedBlockerStepId?: string;
}

export interface AdaptationEvent {
  id: string;
  timestamp: string;
  originalStepTitle: string;
  difficultyReported: string;
  rootCauseCategory: string;
  alternativeStrategy: string;
  replacementTitles: string[];
}

export interface ReminderItem {
  id: string;
  title: string;
  scheduleLabel: string;
  timeOfDay: string;
  stepId?: string;
  enabled: boolean;
  lastCompletedDate?: string;
}

export interface JourneyState {
  hasSelectedLanguage: boolean;
  language: LanguageCode;
  activeSampleId: string | null;
  profile: UserProfile;
  messages: ChatMessage[];
  readyForRoadmap: boolean;
  roadmap: CareerRoadmap | null;
  adaptations: AdaptationEvent[];
  reminders: ReminderItem[];
  lastSavedAt: string;
}

export interface AssistantTurnResponse {
  reply: string;
  spokenSummary: string;
  needsClarification: boolean;
  readyForRoadmap: boolean;
  detectedBlockerStepId?: string;
  suggestedQuickReplies: string[];
  extractedProfile?: {
    name?: string;
    educationLevel?: string;
    degreeOrField?: string;
    careerInterest?: string;
    locationOrContext?: string;
    weeklyHours?: string;
    detectedLanguage?: string;
    newDifficulties?: string[];
  };
}

export interface RerouteProposal {
  empathyMessage: string;
  rootCauseCategory: string;
  alternativeStrategy: string;
  spokenSummary: string;
  replacementSteps: Array<{
    id: string;
    title: string;
    description: string;
    timeline: string;
    effortHours: string;
    skills: string[];
    sampleResources: SampleResource[];
    verificationTip: string;
  }>;
}
