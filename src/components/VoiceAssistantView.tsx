import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Edit3,
  Keyboard,
  Loader2,
  Map,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import { getLanguageConfig } from "../data/languages";
import { useSpeech } from "../hooks/useSpeech";
import { generatePersonalizedRoadmap, sendAssistantTurn } from "../services/api";
import type {
  AppSection,
  CareerRoadmap,
  ChatMessage,
  JourneyState,
} from "../types/journey";

interface VoiceAssistantViewProps {
  state: JourneyState;
  onAppendMessage: (msg: ChatMessage) => void;
  onMergeProfile: (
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
  ) => void;
  onRoadmapGenerated: (roadmap: CareerRoadmap) => void;
  onNavigate: (section: AppSection) => void;
  onJumpToRerouteStep: (stepId: string) => void;
}

function nowTime(): string {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function VoiceAssistantView({
  state,
  onAppendMessage,
  onMergeProfile,
  onRoadmapGenerated,
  onNavigate,
  onJumpToRerouteStep,
}: VoiceAssistantViewProps) {
  const langConfig = getLanguageConfig(state.language);
  const speech = useSpeech(state.language);

  const [textInput, setTextInput] = useState("");
  const [confirmDraft, setConfirmDraft] = useState("");
  const [pendingConfidence, setPendingConfidence] = useState<number | null>(null);
  const [pendingNeedsReview, setPendingNeedsReview] = useState(false);
  const [alwaysConfirmVoice, setAlwaysConfirmVoice] = useState(false);
  const [autoSpeakReplies, setAutoSpeakReplies] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isBuildingRoadmap, setIsBuildingRoadmap] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const textInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.messages, isSending]);

  // Handle captured voice transcript with low-confidence safety gate
  useEffect(() => {
    if (!speech.capturedSpeech) return;
    const { transcript, confidence, isLowConfidence } = speech.capturedSpeech;

    if (isLowConfidence || alwaysConfirmVoice) {
      setConfirmDraft(transcript);
      setPendingConfidence(confidence);
      setPendingNeedsReview(true);
      speech.clearCapturedSpeech();
    } else {
      speech.clearCapturedSpeech();
      void handleSendUserMessage(transcript, "voice", confidence);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speech.capturedSpeech]);

  const handleSendUserMessage = async (
    rawText: string,
    mode: "voice" | "text",
    confidence?: number
  ) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    setApiError(null);
    setPendingNeedsReview(false);
    setConfirmDraft("");
    setPendingConfidence(null);
    if (mode === "text") {
      setTextInput("");
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: nowTime(),
      inputMode: mode,
      confidence,
    };

    const historyForApi = [
      ...state.messages.map((m) => ({ role: m.role, text: m.text })),
    ];

    onAppendMessage(userMsg);
    setIsSending(true);

    try {
      const pendingSteps = state.roadmap
        ? state.roadmap.phases
            .flatMap((p) => p.steps)
            .filter((s) => s.status !== "completed")
            .map((s) => ({ id: s.id, title: s.title }))
        : [];

      const result = await sendAssistantTurn({
        language: state.language,
        userMessage: trimmed,
        history: historyForApi,
        profile: state.profile,
        roadmapSummary: state.roadmap
          ? `${state.roadmap.title} (${state.roadmap.targetRole})`
          : undefined,
        pendingSteps,
      });

      onMergeProfile(result.extractedProfile, result.readyForRoadmap);

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: result.reply,
        spokenText: result.spokenSummary || result.reply,
        timestamp: nowTime(),
        needsClarification: result.needsClarification,
        suggestedQuickReplies: result.suggestedQuickReplies || [],
        detectedBlockerStepId: result.detectedBlockerStepId || undefined,
      };

      onAppendMessage(assistantMsg);

      if (autoSpeakReplies && speech.ttsSupported) {
        speech.speak(assistantMsg.spokenText || assistantMsg.text, assistantMsg.id);
      }
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : "Unable to reach LIFEWISE AI right now. Please try again."
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleGenerateRoadmap = async () => {
    if (isBuildingRoadmap) return;
    setApiError(null);
    setIsBuildingRoadmap(true);

    try {
      const conversationSummary = state.messages
        .slice(-12)
        .map((m) => `${m.role === "user" ? "Student" : "Guide"}: ${m.text}`)
        .join("\n");

      const { roadmap, spokenIntro } = await generatePersonalizedRoadmap({
        language: state.language,
        profile: state.profile,
        conversationSummary,
      });

      onRoadmapGenerated(roadmap);

      const announcement: ChatMessage = {
        id: `rm-msg-${Date.now()}`,
        role: "assistant",
        text: `Your personalized roadmap "${roadmap.title}" is ready! Review each step, mark tasks as you progress, or tell me if any step feels difficult so I can build an alternative route.`,
        spokenText: spokenIntro,
        timestamp: nowTime(),
      };
      onAppendMessage(announcement);

      if (autoSpeakReplies && speech.ttsSupported) {
        speech.speak(spokenIntro, announcement.id);
      }
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : "Could not generate roadmap right now. Please try again."
      );
    } finally {
      setIsBuildingRoadmap(false);
    }
  };

  const handleEditMessage = (text: string) => {
    setTextInput(text);
    speech.setAutoFallbackToText(true);
    setTimeout(() => textInputRef.current?.focus(), 60);
  };

  const latestAssistantMsg = [...state.messages]
    .reverse()
    .find((m) => m.role === "assistant");
  const quickReplies =
    latestAssistantMsg?.suggestedQuickReplies?.length
      ? latestAssistantMsg.suggestedQuickReplies
      : langConfig.sampleVoicePrompts;

  const canBuildRoadmap =
    state.readyForRoadmap ||
    Boolean(state.profile.careerInterest) ||
    state.messages.filter((m) => m.role === "user").length >= 1;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Main Voice + Conversation Column */}
      <div className="flex flex-col rounded-2xl border border-slate-200 bg-white lg:col-span-8">
        {/* Session Controls Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h1 className="font-display text-base font-semibold text-slate-900">
              Voice &amp; Text Career Guide
            </h1>
            <p className="text-xs text-slate-500">
              {langConfig.label} ({langConfig.nativeLabel}) · Recognition locale{" "}
              <span className="font-mono-tabular">{langConfig.speechLang}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAlwaysConfirmVoice((v) => !v)}
              className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                alwaysConfirmVoice
                  ? "border-teal-700 bg-teal-50 text-teal-800"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              Confirm speech: {alwaysConfirmVoice ? "Always" : "When unclear"}
            </button>

            <button
              type="button"
              onClick={() => {
                if (autoSpeakReplies) speech.stopSpeaking();
                setAutoSpeakReplies((v) => !v);
              }}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                autoSpeakReplies
                  ? "border-teal-700 bg-teal-50 text-teal-800"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {autoSpeakReplies ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span>Spoken replies: {autoSpeakReplies ? "On" : "Off"}</span>
            </button>
          </div>
        </div>

        {/* Conversation Feed */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 max-h-[460px] min-h-[300px]">
          {state.messages.map((msg) => {
            const isUser = msg.role === "user";
            const isThisSpeaking = speech.speakingMessageId === msg.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[80%] ${
                    isUser
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-[#F7F8FA] text-slate-900"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {msg.detectedBlockerStepId && (
                    <div className="mt-3 border-t border-slate-200 pt-2.5">
                      <button
                        type="button"
                        onClick={() => onJumpToRerouteStep(msg.detectedBlockerStepId!)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                      >
                        Find an Alternative Route for this Step
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-1.5 flex items-center gap-3 px-1 text-xs text-slate-500">
                  <span className="font-mono-tabular">{msg.timestamp}</span>
                  {isUser && msg.inputMode && (
                    <span>
                      {msg.inputMode === "voice" ? "Voice" : "Typed"}
                      {typeof msg.confidence === "number"
                        ? ` · ${Math.round(msg.confidence * 100)}% clarity`
                        : ""}
                    </span>
                  )}
                  {isUser ? (
                    <button
                      type="button"
                      onClick={() => handleEditMessage(msg.text)}
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-teal-700"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Edit / Correct</span>
                    </button>
                  ) : (
                    speech.ttsSupported && (
                      <button
                        type="button"
                        onClick={() =>
                          isThisSpeaking
                            ? speech.stopSpeaking()
                            : speech.speak(msg.spokenText || msg.text, msg.id)
                        }
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-teal-700"
                      >
                        {isThisSpeaking ? (
                          <>
                            <VolumeX className="h-3.5 w-3.5 text-teal-700" />
                            <span className="text-teal-700">Stop audio</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>Listen</span>
                          </>
                        )}
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
              <span>LIFEWISE AI is thinking through your situation...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Low-Confidence Confirmation & Edit Banner */}
        {pendingNeedsReview && (
          <div className="border-t border-amber-200 bg-amber-50/70 px-5 py-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-amber-900">
                  Please confirm what you said before we continue
                  {pendingConfidence !== null
                    ? ` (Voice clarity: ${Math.round(pendingConfidence * 100)}%)`
                    : ""}
                </p>
                <p className="mt-0.5 text-xs text-amber-800">
                  Background noise or mixed accents can affect recognition. Edit any word below or
                  speak again.
                </p>
              </div>
            </div>
            <textarea
              value={confirmDraft}
              onChange={(e) => setConfirmDraft(e.target.value)}
              rows={2}
              aria-label="Edit recognized speech before sending"
              className="mt-2.5 w-full rounded-xl border border-amber-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  void handleSendUserMessage(
                    confirmDraft,
                    "voice",
                    pendingConfidence ?? undefined
                  )
                }
                disabled={!confirmDraft.trim() || isSending}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Confirm &amp; Send</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingNeedsReview(false);
                  setConfirmDraft("");
                  speech.startListening();
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Speak Again</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingNeedsReview(false);
                  setConfirmDraft("");
                }}
                className="min-h-[40px] px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Voice / API Error Notice */}
        {(speech.voiceError || apiError) && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border-t border-red-200 bg-red-50 px-5 py-3 text-xs text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div className="flex-1">
              <p className="font-medium">{apiError || speech.voiceError}</p>
            </div>
          </div>
        )}

        {/* Prominent Voice-First Control Dock */}
        <div className="border-t border-slate-200 bg-[#F7F8FA]/60 px-5 py-5">
          {/* Quick Tap Suggestions */}
          <div className="mb-4">
            <p className="text-xs font-medium text-slate-500">
              Try saying or tapping a reply:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {quickReplies.slice(0, 3).map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isSending}
                  onClick={() => void handleSendUserMessage(prompt, "text")}
                  className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs text-slate-700 transition-colors hover:border-teal-700 hover:text-teal-800 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Central Prominent Microphone Control */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-5 text-center">
            <div className="relative flex items-center justify-center">
              {speech.isListening && (
                <span
                  aria-hidden="true"
                  className="animate-mic-ripple absolute h-20 w-20 rounded-full bg-red-500/25"
                />
              )}
              <button
                type="button"
                onClick={
                  speech.isListening ? speech.stopListening : speech.startListening
                }
                disabled={isSending}
                aria-label={
                  speech.isListening
                    ? "Stop listening"
                    : "Start speaking to LIFEWISE AI"
                }
                className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-full text-white shadow-sm transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 disabled:opacity-50 ${
                  speech.isListening
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-teal-700 hover:bg-teal-800"
                }`}
              >
                {speech.isListening ? (
                  <MicOff className="h-7 w-7" />
                ) : (
                  <Mic className="h-7 w-7" />
                )}
              </button>
            </div>

            <p className="mt-3 text-sm font-medium text-slate-900">
              {speech.isListening
                ? "Listening... Tap to stop when finished"
                : langConfig.micPromptHint}
            </p>
            {speech.interimTranscript ? (
              <p className="mt-1.5 max-w-lg text-sm italic text-teal-800">
                “{speech.interimTranscript}”
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-500">
                {speech.isSupported
                  ? "Supports Indian English, Tamil, Hindi & mixed speech. Low-clarity speech will ask for confirmation."
                  : "Browser microphone recognition is unavailable here — use the text box below."}
              </p>
            )}
          </div>

          {/* Always-Accessible Text Alternative Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendUserMessage(textInput, "text");
            }}
            className="mt-4"
          >
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Keyboard className="h-3.5 w-3.5" />
                <span>
                  {speech.autoFallbackToText
                    ? "Text input active (microphone unavailable or manual mode)"
                    : "Prefer typing or correcting? Type in English, Tamil, Hindi, Tanglish, or Hinglish"}
                </span>
              </span>
            </div>
            <div className="flex items-end gap-2">
              <textarea
                ref={textInputRef}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSendUserMessage(textInput, "text");
                  }
                }}
                rows={2}
                placeholder="Type your question, degree, career goal, or difficulty..."
                className="flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!textInput.trim() || isSending}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right Column: Live Life Journey Continuity Engine Sidebar */}
      <aside className="space-y-5 lg:col-span-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Life Journey Continuity Record
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            LIFEWISE AI captures your situation continuously so you never have to repeat your story.
          </p>

          <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-xs">
            <div>
              <dt className="text-slate-500">Education Level</dt>
              <dd className="mt-0.5 text-sm font-medium text-slate-900">
                {state.profile.educationLevel || "Waiting to learn..."}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Degree / Stream</dt>
              <dd className="mt-0.5 text-sm font-medium text-slate-900">
                {state.profile.degreeOrField || "Not mentioned yet"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Career Goal</dt>
              <dd className="mt-0.5 text-sm font-medium text-slate-900">
                {state.profile.careerInterest || "Tell me what roles interest you"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Difficulties Identified</dt>
              <dd className="mt-1">
                {state.profile.difficulties.length > 0 ? (
                  <ul className="space-y-1 text-xs text-slate-700">
                    {state.profile.difficulties.map((d, i) => (
                      <li key={i}>• {d}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-slate-400">
                    None captured yet
                  </span>
                )}
              </dd>
            </div>
          </dl>

          <div className="mt-5 border-t border-slate-100 pt-4 space-y-2.5">
            <button
              type="button"
              disabled={!canBuildRoadmap || isBuildingRoadmap}
              onClick={() => void handleGenerateRoadmap()}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-50"
            >
              {isBuildingRoadmap ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Building Your Roadmap...</span>
                </>
              ) : (
                <>
                  <Map className="h-4 w-4" />
                  <span>
                    {state.roadmap
                      ? "Refresh Personalized Roadmap"
                      : "Generate Personalized Roadmap"}
                  </span>
                </>
              )}
            </button>

            {state.roadmap && (
              <button
                type="button"
                onClick={() => onNavigate("roadmap")}
                className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
              >
                View Active Roadmap ({state.roadmap.phases.length} Phases)
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Voice Clarity Safeguards
          </h3>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600">
            <li>• Low-clarity or noisy speech pauses for your review before sending.</li>
            <li>• Edit any previous message if a word or accent was misunderstood.</li>
            <li>• Spoken answers always include clear readable text alongside audio.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
