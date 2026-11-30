import { useState } from "react";
import { ArrowRight, Globe, Mic, Volume2, VolumeX } from "lucide-react";
import { LANGUAGES } from "../data/languages";
import { SAMPLE_JOURNEYS } from "../data/sampleJourneys";
import type { LanguageCode } from "../types/journey";

interface LanguageSelectorProps {
  currentLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  onLoadSample: (sampleId: string) => void;
}

const HERO_IMAGE = "/src/assets/images/lifewise_student_study_1795785011047.jpg";

export function LanguageSelector({
  currentLanguage,
  onSelectLanguage,
  onLoadSample,
}: LanguageSelectorProps) {
  const [selected, setSelected] = useState<LanguageCode>(currentLanguage);
  const [previewingCode, setPreviewingCode] = useState<LanguageCode | null>(null);
  const [imgError, setImgError] = useState(false);

  const selectedConfig = LANGUAGES.find((l) => l.code === selected) ?? LANGUAGES[0];

  const handlePreviewGreeting = (langCode: LanguageCode) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const cfg = LANGUAGES.find((l) => l.code === langCode);
    if (!cfg) return;

    if (previewingCode === langCode) {
      window.speechSynthesis.cancel();
      setPreviewingCode(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cfg.welcomeGreeting);
    utterance.lang = cfg.ttsLang;
    utterance.rate = 0.96;
    utterance.onstart = () => setPreviewingCode(langCode);
    utterance.onend = () => setPreviewingCode(null);
    utterance.onerror = () => setPreviewingCode(null);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="relative min-h-screen text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#07091b]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
          <span className="neon-text-brand font-display text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0">
            LIFEWISE AI
          </span>
          <span className="hidden text-sm text-slate-300 sm:inline whitespace-nowrap">
            Personal Life Guidance Assistant
          </span>
          <button
            type="button"
            onClick={() => onSelectLanguage(selected)}
            className="neon-btn-primary min-h-[42px] rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            Start in {selectedConfig.label}
          </button>
        </div>
      </header>

      <main className="animate-page-enter mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          {/* Left: Language Selection Flow */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-sm font-medium text-cyan-300">
                Voice-First Career Guidance · English, தமிழ், हिन्दी
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Choose the language you feel most comfortable speaking
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
                Speak naturally in English, Tamil, Hindi, Tanglish, or Hinglish. LIFEWISE AI turns
                career confusion into an achievable step-by-step plan and adapts whenever you face
                a real-life hurdle.
              </p>

              <div
                className="mt-6 grid gap-3 sm:grid-cols-2"
                role="radiogroup"
                aria-label="Choose your language"
              >
                {LANGUAGES.map((lang) => {
                  const isActive = selected === lang.code;
                  const isPreviewing = previewingCode === lang.code;
                  return (
                    <div
                      key={lang.code}
                      onClick={() => setSelected(lang.code)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelected(lang.code);
                        }
                      }}
                      role="radio"
                      aria-checked={isActive}
                      tabIndex={0}
                      className={`neon-glass neon-glass-interactive group flex min-h-[88px] cursor-pointer flex-col justify-between rounded-2xl p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                        isActive
                          ? "!border-cyan-400/80 shadow-[0_0_24px_rgba(34,211,238,0.22)] ring-1 ring-fuchsia-400/50"
                          : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display text-base font-semibold text-white">
                              {lang.label}
                            </span>
                            <span className="text-slate-500" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-sm font-medium text-cyan-200">
                              {lang.nativeLabel}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-300">
                            {lang.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelected(lang.code);
                            handlePreviewGreeting(lang.code);
                          }}
                          aria-label={`Listen to ${lang.label} welcome greeting`}
                          className={`flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-xl border transition-colors ${
                            isPreviewing
                              ? "border-fuchsia-400/70 bg-fuchsia-500/20 text-fuchsia-200"
                              : "border-white/15 bg-white/5 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200"
                          }`}
                        >
                          {isPreviewing ? (
                            <VolumeX className="h-4 w-4" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="neon-glass mt-6 rounded-2xl p-5">
                <p className="text-xs font-medium text-cyan-300">
                  Selected Greeting · {selectedConfig.label} ({selectedConfig.nativeLabel})
                </p>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-white">
                  “{selectedConfig.welcomeGreeting}”
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectLanguage(selected)}
                    className="neon-btn-primary inline-flex min-h-[48px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                  >
                    <Mic className="h-4 w-4" />
                    Continue with Voice &amp; Text
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <span className="text-xs text-slate-300">
                    Text typing is always available if your mic is off.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial Grounding Image + Continuity Summary */}
          <div className="flex flex-col lg:col-span-5">
            <div className="neon-glass relative flex-1 overflow-hidden rounded-2xl min-h-[280px]">
              {!imgError ? (
                <img
                  src={HERO_IMAGE}
                  alt="Indian college student planning a career roadmap at a sunlit study desk"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover opacity-90"
                />
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-indigo-950 to-purple-950 p-8 text-center text-white">
                  <Globe className="h-10 w-10 text-cyan-300" />
                  <p className="mt-3 font-display text-lg font-semibold">
                    From Graduation Confusion to Clear Daily Steps
                  </p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#050514] via-[#090821]/55 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="text-xs font-medium text-cyan-300">
                  Life Journey Continuity Engine
                </p>
                <p className="mt-1 font-display text-lg font-semibold leading-snug text-white">
                  Remembers your goals, tracks completed milestones, and reroutes when real-life
                  obstacles appear.
                </p>
                <p className="mt-2 text-xs text-slate-300">
                  Progress saved locally on your device · No account required
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sample Demonstration Journeys */}
        <section className="mt-12 border-t border-white/10 pt-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Or explore a sample Indian student journey
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Sample demonstration profiles showing voice guidance, roadmaps, and Continuity
                Engine adaptations.
              </p>
            </div>
            <span className="text-xs text-slate-400">
              Sample demonstration data · Editable anytime
            </span>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {SAMPLE_JOURNEYS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onLoadSample(sample.id)}
                className="neon-glass neon-glass-interactive flex flex-col justify-between rounded-2xl p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <div>
                  <p className="text-xs text-fuchsia-300">
                    Sample Journey · {sample.languageTag}
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-white">
                    {sample.label}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">{sample.subtitle}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs font-semibold text-cyan-300">
                  <span>Open sample journey</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
