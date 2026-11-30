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
  const quickReplies = latestAssistantMsg?.suggestedQuickReplies?.length
    ? latestAssistantMsg.suggestedQuickReplies
    : langConfig.sampleVoicePrompts;

  const canBuildRoadmap =
    state.readyForRoadmap ||
    Boolean(state.profile.careerInterest) ||
    state.messages.filter((m) => m.role === "user").length >= 1;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Main Voice + Conversation Column */}
      <div className="neon-glass flex flex-col overflow-hidden rounded-2xl lg:col-span-8">
        {/* Session Controls Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <h1 className="font-display text-base font-semibold text-white">
              Voice &amp; Text Career Guide
            </h1>
            <p className="text-xs text-slate-400">
              {langConfig.label} ({langConfig.nativeLabel}) · Recognition locale{" "}
              <span className="font-mono-tabular text-cyan-300">{langConfig.speechLang}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAlwaysConfirmVoice((v) => !v)}
              className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                alwaysConfirmVoice
                  ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200"
                  : "border-white/12 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white"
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
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                autoSpeakReplies
                  ? "border-fuchsia-400/60 bg-fuchsia-500/15 text-fuchsia-200"
                  : "border-white/12 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white"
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
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5 max-h-[460px] min-h-[300px]">
          {state.messages.map((msg) => {
            const isUser = msg.role === "user";
            const isThisSpeaking = speech.speakingMessageId === msg.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[82%] ${
                    isUser
                      ? "bg-gradient-to-br from-blue-600/85 via-indigo-600/85 to-fuchsia-600/85 text-white shadow-[0_4px_20px_rgba(59,130,246,0.28)]"
                      : "border border-cyan-400/20 bg-white/[0.06] text-slate-100"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {msg.detectedBlockerStepId && (
                    <div className="mt-3 border-t border-white/15 pt-2.5">
                      <button
                        type="button"
                        onClick={() => onJumpToRerouteStep(msg.detectedBlockerStepId!)}
                        className="neon-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                      >
                        Find an Alternative Route for this Step
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-3 px-1 text-xs text-slate-400">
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
                      className="inline-flex items-center gap-1 text-slate-300 hover:text-cyan-300"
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
                        className="inline-flex items-center gap-1 text-slate-300 hover:text-cyan-300"
                      >
                        {isThisSpeaking ? (
                          <>
                            <VolumeX className="h-3.5 w-3.5 text-fuchsia-300" />
                            <span className="text-fuchsia-300">Stop audio</span>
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
            <div className="flex items-center gap-2 text-sm text-cyan-200">
              <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
              <span>LIFEWISE AI is thinking through your situation...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Low-Confidence Confirmation & Edit Banner */}
        {pendingNeedsReview && (
          <div className="border-t border-amber-400/35 bg-amber-500/10 px-5 py-4">
            <div>
              <p className="text-xs font-semibold text-amber-200">
                Please confirm what you said before we continue
                {pendingConfidence !== null
                  ? ` (Voice clarity: ${Math.round(pendingConfidence * 100)}%)`
                  : ""}
              </p>
              <p className="mt-0.5 text-xs text-amber-100/80">
                Background noise or mixed accents can affect recognition. Edit any word below or
                speak again.
              </p>
            </div>
            <textarea
              value={confirmDraft}
              onChange={(e) => setConfirmDraft(e.target.value)}
              rows={2}
              aria-label="Edit recognized speech before sending"
              className="neon-input mt-2.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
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
                className="neon-btn-primary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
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
                className="neon-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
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
                className="min-h-[42px] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white"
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
            className="flex items-start gap-2.5 border-t border-rose-400/35 bg-rose-500/12 px-5 py-3 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div className="flex-1">
              <p className="font-medium">{apiError || speech.voiceError}</p>
            </div>
          </div>
        )}

        {/* Prominent Voice-First Control Dock */}
        <div className="border-t border-white/10 bg-[#07091b]/55 px-4 py-5 sm:px-5">
          {/* Quick Tap Suggestions */}
          <div className="mb-4">
            <p className="text-xs font-medium text-slate-400">
              Try saying or tapping a reply:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {quickReplies.slice(0, 3).map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isSending}
                  onClick={() => void handleSendUserMessage(prompt, "text")}
                  className="min-h-[40px] rounded-xl border border-white/12 bg-white/[0.04] px-3 py-1.5 text-left text-xs text-slate-200 transition-all hover:border-cyan-400/60 hover:bg-cyan-500/10 hover:text-white disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Central Prominent Glowing Microphone Control */}
          <div className="neon-glass-subtle flex flex-col items-center justify-center rounded-2xl px-4 py-5 text-center">
            <div className="relative flex items-center justify-center">
              {speech.isListening ? (
                <span
                  aria-hidden="true"
                  className="animate-mic-ripple absolute h-20 w-20 rounded-full bg-rose-500/40"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="absolute h-20 w-20 rounded-full bg-cyan-400/15 blur-md"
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
                className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-full text-white transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 disabled:opacity-50 ${
                  speech.isListening
                    ? "bg-gradient-to-br from-rose-500 to-pink-600 shadow-[0_0_28px_rgba(244,63,94,0.6)]"
                    : "bg-gradient-to-br from-cyan-500 via-blue-500 to-fuchsia-500 shadow-[0_0_28px_rgba(34,211,238,0.45)] hover:brightness-110"
                }`}
              >
                {speech.isListening ? (
                  <MicOff className="h-7 w-7" />
                ) : (
                  <Mic className="h-7 w-7" />
                )}
              </button>
            </div>

            <p className="mt-3 text-sm font-semibold text-white">
              {speech.isListening
                ? "Listening... Tap to stop when finished"
                : langConfig.micPromptHint}
            </p>
            {speech.interimTranscript ? (
              <p className="mt-1.5 max-w-lg text-sm italic text-cyan-300">
                “{speech.interimTranscript}”
              </p>
            ) : (
              <p className="mt-1 text-xs text-slate-400">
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
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Keyboard className="h-3.5 w-3.5 text-cyan-300" />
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
                className="neon-input flex-1 resize-none rounded-xl px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={!textInput.trim() || isSending}
                className="neon-btn-primary inline-flex min-h-[48px] items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-40 whitespace-nowrap"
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
        <div className="neon-glass rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-white">
            Life Journey Continuity Record
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            LIFEWISE AI captures your situation continuously so you never have to repeat your story.
          </p>

          <dl className="mt-4 space-y-3 border-t border-white/10 pt-4 text-xs">
            <div>
              <dt className="text-slate-400">Education Level</dt>
              <dd className="mt-0.5 text-sm font-medium text-white">
                {state.profile.educationLevel || "Waiting to learn..."}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Degree / Stream</dt>
              <dd className="mt-0.5 text-sm font-medium text-white">
                {state.profile.degreeOrField || "Not mentioned yet"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Career Goal</dt>
              <dd className="mt-0.5 text-sm font-medium text-cyan-200">
                {state.profile.careerInterest || "Tell me what roles interest you"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Difficulties Identified</dt>
              <dd className="mt-1">
                {state.profile.difficulties.length > 0 ? (
                  <ul className="space-y-1 text-xs text-slate-200">
                    {state.profile.difficulties.map((d, i) => (
                      <li key={i}>• {d}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-slate-500">None captured yet</span>
                )}
              </dd>
            </div>
          </dl>

          <div className="mt-5 border-t border-white/10 pt-4 space-y-2.5">
            <button
              type="button"
              disabled={!canBuildRoadmap || isBuildingRoadmap}
              onClick={() => void handleGenerateRoadmap()}
              className="neon-btn-primary inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-45"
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
                className="neon-btn-secondary inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2 text-xs font-medium"
              >
                View Active Roadmap ({state.roadmap.phases.length} Phases)
              </button>
            )}
          </div>
        </div>

        <div className="neon-glass rounded-2xl p-5">
          <h3 className="font-display text-sm font-semibold text-white">
            Voice Clarity Safeguards
          </h3>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-300">
            <li>• Low-clarity or noisy speech pauses for your review before sending.</li>
            <li>• Edit any previous message if a word or accent was misunderstood.</li>
            <li>• Spoken answers always include clear readable text alongside audio.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
