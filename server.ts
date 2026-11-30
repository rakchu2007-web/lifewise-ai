import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const PRIMARY_FAST_MODEL = "gemini-3.1-flash-lite";
const FALLBACK_FAST_MODEL = "gemini-4-hydrogen";

let primaryCooldownUntil = 0;

interface FastModelCandidate {
  model: string;
  thinkingLevel: ThinkingLevel;
}

function getFastModelCandidates(): FastModelCandidate[] {
  const fallback: FastModelCandidate = {
    model: FALLBACK_FAST_MODEL,
    thinkingLevel: ThinkingLevel.LOW,
  };
  const primary: FastModelCandidate = {
    model: PRIMARY_FAST_MODEL,
    thinkingLevel: ThinkingLevel.MINIMAL,
  };
  if (Date.now() < primaryCooldownUntil) {
    return [fallback, primary];
  }
  return [primary, fallback];
}

function isTransientOverload(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    msg.includes("503") ||
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("timeout")
  );
}

async function runWithFastFallback<T>(
  runner: (candidate: FastModelCandidate) => Promise<T>
): Promise<T> {
  const candidates = getFastModelCandidates();
  let lastError: unknown;
  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];
    try {
      return await runner(candidate);
    } catch (err) {
      lastError = err;
      if (candidate.model === PRIMARY_FAST_MODEL && isTransientOverload(err)) {
        primaryCooldownUntil = Date.now() + 60_000;
      }
      if (!isTransientOverload(err) || i === candidates.length - 1) {
        throw err;
      }
    }
  }
  throw lastError;
}

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets."
    );
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (
    lower.includes("api_key_invalid") ||
    lower.includes("api key") ||
    lower.includes("permission_denied") ||
    lower.includes("403")
  ) {
    return {
      status: 401,
      message:
        "Unable to connect to Gemini AI. Please verify your API key in Settings > Secrets.",
    };
  }
  if (lower.includes("resource_exhausted") || lower.includes("429") || lower.includes("quota")) {
    return {
      status: 429,
      message:
        "LIFEWISE AI is temporarily busy due to rate limits. Please wait a few seconds and retry.",
    };
  }
  if (lower.includes("503") || lower.includes("unavailable") || lower.includes("high demand")) {
    return {
      status: 503,
      message:
        "Gemini AI is experiencing temporary high demand. Please tap Retry in a moment.",
    };
  }
  if (lower.includes("not_found") || lower.includes("404")) {
    return {
      status: 404,
      message: "The configured Gemini model could not be reached. Please retry shortly.",
    };
  }
  return {
    status: 500,
    message: "Something went wrong while contacting LIFEWISE AI. Please tap Retry.",
  };
}

const LANGUAGE_GUIDANCE: Record<string, string> = {
  en: "Reply in simple, warm Indian English without jargon.",
  ta: "Reply in natural spoken Tamil (தமிழ் script) using common English career words where natural.",
  hi: "Reply in natural spoken Hindi (हिन्दी script) using common English career words where natural.",
  tanglish:
    "Reply in friendly Tanglish (Roman Tamil + simple English, e.g., 'Super! Ungalukku coding interest irukka illa non-coding roles paakureengala?').",
  hinglish:
    "Reply in friendly Hinglish (Roman Hindi + simple English, e.g., 'Bahut badhiya! Kya aap coding roles try karna chahte hain ya non-coding options?').",
};

interface CompactProfile {
  name?: string;
  educationLevel?: string;
  degreeOrField?: string;
  careerInterest?: string;
  difficulties?: string[];
  locationOrContext?: string;
  weeklyHours?: string;
}

interface TurnRequestBody {
  language: string;
  userMessage: string;
  history: Array<{ role: "user" | "assistant"; text: string }>;
  profile: CompactProfile;
  roadmapSummary?: string;
  pendingSteps?: Array<{ id: string; title: string }>;
}

interface RoadmapRequestBody {
  language: string;
  profile: CompactProfile;
  conversationSummary: string;
}

interface RerouteRequestBody {
  language: string;
  profile: CompactProfile;
  roadmapTitle: string;
  blockedStep: {
    id: string;
    title: string;
    description: string;
    timeline: string;
  };
  difficultyDescription: string;
  completedStepTitles: string[];
}

function summarizeProfile(profile?: CompactProfile): string {
  if (!profile) return "None";
  const parts: string[] = [];
  if (profile.name) parts.push(`Name:${profile.name}`);
  if (profile.educationLevel) parts.push(`Edu:${profile.educationLevel}`);
  if (profile.degreeOrField) parts.push(`Field:${profile.degreeOrField}`);
  if (profile.careerInterest) parts.push(`Goal:${profile.careerInterest}`);
  if (profile.locationOrContext) parts.push(`Loc:${profile.locationOrContext}`);
  if (profile.weeklyHours) parts.push(`Time:${profile.weeklyHours}`);
  if (Array.isArray(profile.difficulties) && profile.difficulties.length > 0) {
    parts.push(`Diff:${profile.difficulties.slice(-4).join("; ")}`);
  }
  return parts.length > 0 ? parts.join(" | ") : "None";
}

function formatRecentHistory(
  history?: Array<{ role: "user" | "assistant"; text: string }>
): string {
  if (!Array.isArray(history) || history.length === 0) return "";
  return history
    .slice(-4)
    .map((m) => {
      const clean = (m.text || "").trim().slice(0, 220);
      return `${m.role === "user" ? "U" : "A"}: ${clean}`;
    })
    .join("\n");
}

function parseMetaTrailer(rawMeta: string) {
  const cleaned = rawMeta
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return null;

  try {
    const m = JSON.parse(cleaned.slice(start, end + 1)) as {
      ready?: boolean;
      clarify?: boolean;
      blocker?: string;
      replies?: string[];
      profile?: {
        name?: string;
        edu?: string;
        field?: string;
        goal?: string;
        loc?: string;
        hrs?: string;
        lang?: string;
        diff?: string[];
      };
    };

    const p = m.profile || {};
    return {
      readyForRoadmap: Boolean(m.ready),
      needsClarification: Boolean(m.clarify),
      detectedBlockerStepId: typeof m.blocker === "string" ? m.blocker.trim() : "",
      suggestedQuickReplies: Array.isArray(m.replies)
        ? m.replies.filter((r): r is string => typeof r === "string" && r.trim().length > 0).slice(0, 3)
        : [],
      extractedProfile: {
        name: p.name || "",
        educationLevel: p.edu || "",
        degreeOrField: p.field || "",
        careerInterest: p.goal || "",
        locationOrContext: p.loc || "",
        weeklyHours: p.hrs || "",
        detectedLanguage: p.lang || "",
        newDifficulties: Array.isArray(p.diff)
          ? p.diff.filter((d): d is string => typeof d === "string" && d.trim().length > 0)
          : [],
      },
    };
  } catch {
    return null;
  }
}

const app = express();
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Fast single-call SSE streaming endpoint for voice/text conversation
app.post("/api/assistant/turn-stream", async (req, res) => {
  const body = req.body as TurnRequestBody;
  const userMessage = typeof body.userMessage === "string" ? body.userMessage.trim() : "";
  if (!userMessage) {
    res.status(400).json({ error: "Please provide a message to continue." });
    return;
  }

  const langKey = LANGUAGE_GUIDANCE[body.language] ? body.language : "en";
  const recentHistory = formatRecentHistory(body.history);
  const profileSummary = summarizeProfile(body.profile);
  const pendingText =
    Array.isArray(body.pendingSteps) && body.pendingSteps.length > 0
      ? body.pendingSteps
          .slice(0, 5)
          .map((s) => `[${s.id}]${s.title}`)
          .join("; ")
      : "";

  const systemInstruction = `You are LIFEWISE AI, a warm career mentor for Indian students & fresh graduates.
${LANGUAGE_GUIDANCE[langKey]} Match mixed Tamil/Hindi-English naturally.
Rules:
- Keep reply short and spoken-friendly: 2-3 crisp sentences, plain text only (no markdown/bullets/emojis).
- Ask AT MOST ONE clear follow-up question to learn education, career goal, or constraints (device/budget/time/English).
- If input looks garbled/noisy, politely ask them to repeat (set clarify:true).
- Never invent live job openings, fake schemes, or deadlines.
- After the reply, output a newline then [META] followed by one-line JSON:
[META]{"ready":bool,"clarify":bool,"blocker":"stepId or empty","replies":["2-3 short user replies in same language"],"profile":{"name":"","edu":"","field":"","goal":"","loc":"","hrs":"","lang":"","diff":[]}}
Only include newly learned profile fields; set ready:true once education and career goal are known or roadmap is requested.`;

  const promptParts = [`Profile: ${profileSummary}`];
  if (body.roadmapSummary) promptParts.push(`Roadmap: ${body.roadmapSummary}`);
  if (pendingText) promptParts.push(`Pending steps: ${pendingText}`);
  if (recentHistory) promptParts.push(`Recent:\n${recentHistory}`);
  promptParts.push(`User: ${userMessage}`);

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  const writeEvent = (event: string, data: unknown) => {
    if (!res.writableEnded) {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    }
  };

  let clientClosed = false;
  res.on("close", () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  try {
    const ai = getGeminiClient();
    const promptText = promptParts.join("\n");
    const MARKER = "[META]";
    let fullReply = "";
    let metaBuffer = "";
    let metaStarted = false;

    await runWithFastFallback(async (candidate) => {
      const stream = await ai.models.generateContentStream({
        model: candidate.model,
        contents: promptText,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
        },
      });

      let buffer = "";
      metaStarted = false;
      metaBuffer = "";
      fullReply = "";

      for await (const chunk of stream) {
        if (clientClosed) break;
        const text = chunk.text || "";
        if (!text) continue;

        if (metaStarted) {
          metaBuffer += text;
          continue;
        }

        buffer += text;
        const markerIdx = buffer.indexOf(MARKER);
        if (markerIdx !== -1) {
          const before = buffer.slice(0, markerIdx);
          if (before) {
            fullReply += before;
            writeEvent("delta", { text: before });
          }
          metaStarted = true;
          metaBuffer = buffer.slice(markerIdx + MARKER.length);
          buffer = "";
        } else if (buffer.length > MARKER.length) {
          const safeChunk = buffer.slice(0, buffer.length - MARKER.length);
          fullReply += safeChunk;
          writeEvent("delta", { text: safeChunk });
          buffer = buffer.slice(buffer.length - MARKER.length);
        }
      }

      if (!clientClosed && !metaStarted && buffer) {
        fullReply += buffer;
        writeEvent("delta", { text: buffer });
      }
    });

    if (!clientClosed) {
      const cleanReply = fullReply.trim();
      const parsedMeta = parseMetaTrailer(metaBuffer);

      writeEvent("done", {
        reply: cleanReply,
        spokenSummary: cleanReply.replace(/[*#_`~]/g, ""),
        needsClarification: parsedMeta?.needsClarification ?? false,
        readyForRoadmap: parsedMeta?.readyForRoadmap ?? false,
        detectedBlockerStepId: parsedMeta?.detectedBlockerStepId ?? "",
        suggestedQuickReplies: parsedMeta?.suggestedQuickReplies ?? [],
        extractedProfile: parsedMeta?.extractedProfile ?? {},
      });
      res.end();
    }
  } catch (error) {
    const mapped = mapGeminiError(error);
    writeEvent("error", { error: mapped.message, status: mapped.status });
    res.end();
  }
});

app.post("/api/assistant/turn", async (req, res) => {
  try {
    const body = req.body as TurnRequestBody;
    const userMessage = typeof body.userMessage === "string" ? body.userMessage.trim() : "";
    if (!userMessage) {
      res.status(400).json({ error: "Please provide a message to continue." });
      return;
    }

    const langKey = LANGUAGE_GUIDANCE[body.language] ? body.language : "en";
    const recentHistory = formatRecentHistory(body.history);
    const profileSummary = summarizeProfile(body.profile);
    const pendingText =
      Array.isArray(body.pendingSteps) && body.pendingSteps.length > 0
        ? body.pendingSteps
            .slice(0, 5)
            .map((s) => `[${s.id}]${s.title}`)
            .join("; ")
        : "None";

    const systemInstruction = `You are LIFEWISE AI, a warm career mentor for Indian students & fresh graduates.
${LANGUAGE_GUIDANCE[langKey]} Match mixed Tamil/Hindi-English naturally.
Keep reply to 2-3 concise plain sentences, ask AT MOST ONE follow-up question, flag unclear/noisy speech with needsClarification=true, detect any blocked pending step id, and never invent live job openings or deadlines.`;

    const prompt = `Profile: ${profileSummary}
Roadmap: ${body.roadmapSummary || "None"}
Pending: ${pendingText}
Recent:
${recentHistory || "(First turn)"}
User: ${userMessage}`;

    const ai = getGeminiClient();
    const response = await runWithFastFallback((candidate) =>
      ai.models.generateContent({
        model: candidate.model,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              spokenSummary: { type: Type.STRING },
              needsClarification: { type: Type.BOOLEAN },
              readyForRoadmap: { type: Type.BOOLEAN },
              detectedBlockerStepId: { type: Type.STRING },
              suggestedQuickReplies: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              extractedProfile: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  educationLevel: { type: Type.STRING },
                  degreeOrField: { type: Type.STRING },
                  careerInterest: { type: Type.STRING },
                  locationOrContext: { type: Type.STRING },
                  weeklyHours: { type: Type.STRING },
                  detectedLanguage: { type: Type.STRING },
                  newDifficulties: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
              },
            },
            required: [
              "reply",
              "spokenSummary",
              "needsClarification",
              "readyForRoadmap",
              "suggestedQuickReplies",
              "extractedProfile",
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? "{}").trim());
    res.json(parsed);
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post("/api/roadmap/generate", async (req, res) => {
  try {
    const body = req.body as RoadmapRequestBody;
    const langKey = LANGUAGE_GUIDANCE[body.language] ? body.language : "en";

    const systemInstruction = `Life Journey Continuity Engine (LIFEWISE AI): generate a concise, achievable 3-phase career roadmap (2-3 steps per phase) for an Indian student/graduate.
${LANGUAGE_GUIDANCE[langKey]}
Rules:
- Never invent live job openings, official schemes, or application deadlines.
- Label resources as sample evergreen learning tracks (e.g., NPTEL, freeCodeCamp, official docs, YouTube fundamentals) with no fake URLs.
- Adapt to constraints (no laptop, low budget, weak English, limited hours).
- Include 2-3 opportunity categories and 5-6 preparation checklist items.`;

    const prompt = `Profile: ${summarizeProfile(body.profile)}
Recent Context:
${(body.conversationSummary || "Student seeking career clarity.").slice(-900)}`;

    const ai = getGeminiClient();
    const response = await runWithFastFallback((candidate) =>
      ai.models.generateContent({
        model: candidate.model,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              targetRole: { type: Type.STRING },
              summary: { type: Type.STRING },
              estimatedDuration: { type: Type.STRING },
              nextRecommendedAction: { type: Type.STRING },
              spokenIntro: { type: Type.STRING },
              phases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    phaseNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    goal: { type: Type.STRING },
                    steps: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          description: { type: Type.STRING },
                          timeline: { type: Type.STRING },
                          effortHours: { type: Type.STRING },
                          skills: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                          sampleResources: {
                            type: Type.ARRAY,
                            items: {
                              type: Type.OBJECT,
                              properties: {
                                title: { type: Type.STRING },
                                provider: { type: Type.STRING },
                                costType: { type: Type.STRING },
                                format: { type: Type.STRING },
                              },
                              required: ["title", "provider", "costType", "format"],
                            },
                          },
                          verificationTip: { type: Type.STRING },
                        },
                        required: [
                          "id",
                          "title",
                          "description",
                          "timeline",
                          "effortHours",
                          "skills",
                          "sampleResources",
                          "verificationTip",
                        ],
                      },
                    },
                  },
                  required: ["id", "phaseNumber", "title", "duration", "goal", "steps"],
                },
              },
              opportunityCategories: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    category: { type: Type.STRING },
                    typicalRoles: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    entrySkills: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    whereToLook: { type: Type.STRING },
                    sampleGuidanceNote: { type: Type.STRING },
                  },
                  required: [
                    "id",
                    "category",
                    "typicalRoles",
                    "entrySkills",
                    "whereToLook",
                    "sampleGuidanceNote",
                  ],
                },
              },
              preparationChecklist: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    group: { type: Type.STRING },
                    task: { type: Type.STRING },
                    tip: { type: Type.STRING },
                  },
                  required: ["id", "group", "task", "tip"],
                },
              },
            },
            required: [
              "title",
              "targetRole",
              "summary",
              "estimatedDuration",
              "nextRecommendedAction",
              "spokenIntro",
              "phases",
              "opportunityCategories",
              "preparationChecklist",
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? "{}").trim());
    res.json(parsed);
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post("/api/continuity/reroute", async (req, res) => {
  try {
    const body = req.body as RerouteRequestBody;
    const difficulty =
      typeof body.difficultyDescription === "string"
        ? body.difficultyDescription.trim()
        : "";
    if (!difficulty || !body.blockedStep?.title) {
      res.status(400).json({ error: "Please describe the difficulty you are facing." });
      return;
    }

    const langKey = LANGUAGE_GUIDANCE[body.language] ? body.language : "en";

    const systemInstruction = `Life Journey Continuity Engine (LIFEWISE AI): a student is stuck on a roadmap step. Diagnose the obstacle empathetically and return 2 smaller, realistic replacement steps (free/mobile-friendly/bilingual as needed).
${LANGUAGE_GUIDANCE[langKey]}
Never invent live job openings, schemes, or deadlines. Keep spokenSummary plain text.`;

    const prompt = `Roadmap: ${body.roadmapTitle}
Profile: ${summarizeProfile(body.profile)}
Completed: ${(body.completedStepTitles || []).slice(-4).join("; ") || "None"}
Blocked Step: ${body.blockedStep.title} (${body.blockedStep.timeline}) - ${body.blockedStep.description}
Difficulty: ${difficulty}`;

    const ai = getGeminiClient();
    const response = await runWithFastFallback((candidate) =>
      ai.models.generateContent({
        model: candidate.model,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              empathyMessage: { type: Type.STRING },
              rootCauseCategory: { type: Type.STRING },
              alternativeStrategy: { type: Type.STRING },
              spokenSummary: { type: Type.STRING },
              replacementSteps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    timeline: { type: Type.STRING },
                    effortHours: { type: Type.STRING },
                    skills: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    sampleResources: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          provider: { type: Type.STRING },
                          costType: { type: Type.STRING },
                          format: { type: Type.STRING },
                        },
                        required: ["title", "provider", "costType", "format"],
                      },
                    },
                    verificationTip: { type: Type.STRING },
                  },
                  required: [
                    "id",
                    "title",
                    "description",
                    "timeline",
                    "effortHours",
                    "skills",
                    "sampleResources",
                    "verificationTip",
                  ],
                },
              },
            },
            required: [
              "empathyMessage",
              "rootCauseCategory",
              "alternativeStrategy",
              "spokenSummary",
              "replacementSteps",
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text ?? "{}").trim());
    res.json(parsed);
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LIFEWISE AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
