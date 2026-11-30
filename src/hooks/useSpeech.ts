import { useCallback, useEffect, useRef, useState } from "react";
import { getLanguageConfig } from "../data/languages";
import type { LanguageCode } from "../types/journey";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export interface CapturedSpeech {
  transcript: string;
  confidence: number;
  isLowConfidence: boolean;
}

const LOW_CONFIDENCE_THRESHOLD = 0.78;

export function useSpeech(language: LanguageCode) {
  const [isSupported, setIsSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [capturedSpeech, setCapturedSpeech] = useState<CapturedSpeech | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [autoFallbackToText, setAutoFallbackToText] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalBufferRef = useRef<string>("");
  const confidenceListRef = useRef<number[]>([]);

  useEffect(() => {
    const ctor = getSpeechRecognitionCtor();
    const supported = Boolean(ctor);
    setIsSupported(supported);
    if (!supported) {
      setAutoFallbackToText(true);
    }
    setTtsSupported(typeof window !== "undefined" && "speechSynthesis" in window);

    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore teardown errors
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingMessageId(null);
  }, []);

  const speak = useCallback(
    (text: string, messageId?: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const cleaned = text.replace(/[*#_`~]/g, "").trim();
      if (!cleaned) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleaned);
      const langCfg = getLanguageConfig(language);
      utterance.lang = langCfg.ttsLang;
      utterance.rate = 0.96;
      utterance.pitch = 1;

      const voices = window.speechSynthesis.getVoices();
      const targetPrefix = langCfg.ttsLang.toLowerCase();
      const baseLang = targetPrefix.split("-")[0];
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === targetPrefix) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(baseLang)) ||
        voices.find((v) => v.lang.toLowerCase() === "en-in");

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSpeakingMessageId(messageId || "active");
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingMessageId(null);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeakingMessageId(null);
      };

      window.speechSynthesis.speak(utterance);
    },
    [language]
  );

  const clearCapturedSpeech = useCallback(() => {
    setCapturedSpeech(null);
    setInterimTranscript("");
    setVoiceError(null);
  }, []);

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError(
        "Voice recognition is not supported in this browser. You can type your message directly below."
      );
      setAutoFallbackToText(true);
      return;
    }

    stopSpeaking();
    setVoiceError(null);
    setCapturedSpeech(null);
    setInterimTranscript("");
    finalBufferRef.current = "";
    confidenceListRef.current = [];

    try {
      const recognition = new Ctor();
      const langCfg = getLanguageConfig(language);
      recognition.lang = langCfg.speechLang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const alt = res[0];
          if (!alt) continue;
          if (res.isFinal) {
            finalBufferRef.current = `${finalBufferRef.current} ${alt.transcript}`.trim();
            if (typeof alt.confidence === "number" && alt.confidence > 0) {
              confidenceListRef.current.push(alt.confidence);
            }
          } else {
            interim += alt.transcript;
          }
        }
        setInterimTranscript(interim.trim());
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setIsListening(false);
        if (event.error === "no-speech") {
          setVoiceError(
            "I didn't catch clear speech — there may be background noise or silence. Please tap the mic to try again, or type below."
          );
        } else if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setVoiceError(
            "Microphone access was blocked or unavailable. Text input has been opened automatically so you can continue smoothly."
          );
          setAutoFallbackToText(true);
        } else if (event.error === "audio-capture") {
          setVoiceError(
            "No microphone was detected on this device. You can type your message below instead."
          );
          setAutoFallbackToText(true);
        } else if (event.error !== "aborted") {
          setVoiceError(
            "Speech recognition had trouble hearing clearly. Please repeat slowly or type your message below."
          );
          setAutoFallbackToText(true);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        const transcript = finalBufferRef.current.trim();
        if (transcript) {
          const avgConf =
            confidenceListRef.current.length > 0
              ? confidenceListRef.current.reduce((a, b) => a + b, 0) /
                confidenceListRef.current.length
              : 0.7;
          const tooShortOrNoisy = transcript.split(/\s+/).length < 2 && transcript.length < 6;
          const isLowConfidence = avgConf < LOW_CONFIDENCE_THRESHOLD || tooShortOrNoisy;

          setCapturedSpeech({
            transcript,
            confidence: Number(avgConf.toFixed(2)),
            isLowConfidence,
          });
        }
        setInterimTranscript("");
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError(
        "Could not start the microphone right now. Text input is ready below so you can type instead."
      );
      setAutoFallbackToText(true);
    }
  }, [language, stopSpeaking]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      setIsListening(false);
    }
  }, []);

  return {
    isSupported,
    ttsSupported,
    isListening,
    isSpeaking,
    speakingMessageId,
    interimTranscript,
    capturedSpeech,
    voiceError,
    autoFallbackToText,
    setAutoFallbackToText,
    startListening,
    stopListening,
    clearCapturedSpeech,
    speak,
    stopSpeaking,
  };
}
