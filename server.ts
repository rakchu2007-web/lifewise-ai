import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (lower.includes("api_key_invalid") || lower.includes("api key") || lower.includes("permission_denied") || lower.includes("403")) {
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
        "LIFEWISE AI is temporarily busy due to rate limits. Please wait a few seconds and try again.",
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
    message: raw || "Something went wrong while contacting LIFEWISE AI.",
  };
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message.toLowerCase() : "";
      const retryable =
        msg.includes("503") ||
        msg.includes("500") ||
        msg.includes("timeout") ||
        msg.includes("econnreset") ||
        msg.includes("fetch failed");
      if (!retryable || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}

const LANGUAGE_GUIDANCE: Record<string, string> = {
  en: "Respond in simple, warm, clear Indian English suitable for students and recent graduates. Avoid corporate jargon.",
  ta: "Respond primarily in natural, warm spoken Tamil (தமிழ் script) with standard English technical/career terms (like Resume, Coding, Internship, Excel) where natural for Indian students.",
  hi: "Respond primarily in natural, warm spoken Hindi (हिन्दी Devanagari script) with everyday English career terms where natural for Indian students.",
  tanglish:
    "Respond in friendly, natural Tanglish (Tamil written in clear Roman script mixed with simple English, e.g., 'Super! Neenga final year student-aa? Ungalukku coding interest irukka illa non-coding IT roles paakureengala?'). Keep it super easy to read and pronounce.",
  hinglish:
    "Respond in friendly, natural Hinglish (Hindi written in clear Roman script mixed with simple English, e.g., 'Bahut badhiya! Aap final year mein hain. Kya aap coding roles try karna chahte hain ya non-coding IT options?'). Keep it super easy to read and pronounce.",
};

interface TurnRequestBody {
  language: string;
  userMessage: string;
  history: Array<{ role: "user" | "assistant"; text: string }>;
  profile: {
    name?: string;
    educationLevel?: string;
    degreeOrField?: string;
    careerInterest?: string;
    difficulties?: string[];
    locationOrContext?: string;
    weeklyHours?: string;
  };
  roadmapSummary?: string;
  pendingSteps?: Array<{ id: string; title: string }>;
}

interface RoadmapRequestBody {
  language: string;
  profile: {
    name?: string;
    educationLevel?: string;
    degreeOrField?: string;
    careerInterest?: string;
    difficulties?: string[];
    locationOrContext?: string;
    weeklyHours?: string;
  };
  conversationSummary: string;
}

interface RerouteRequestBody {
  language: string;
  profile: {
    educationLevel?: string;
    degreeOrField?: string;
    careerInterest?: string;
    difficulties?: string[];
    locationOrContext?: string;
  };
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

const app = express();
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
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
    const historyLines = Array.isArray(body.history)
      ? body.history
          .slice(-10)
          .map((m) => `${m.role === "user" ? "Student" : "LIFEWISE AI"}: ${m.text}`)
          .join("\n")
      : "";

    const pendingText = Array.isArray(body.pendingSteps) && body.pendingSteps.length > 0
      ? body.pendingSteps.map((s) => `[${s.id}] ${s.title}`).join("; ")
      : "No roadmap steps yet.";

    const systemInstruction = `You are LIFEWISE AI — a warm, empathetic, practical personal life and career guidance assistant built for Indian college students, fresh graduates, and job-seeking youth.

LANGUAGE RULE:
${LANGUAGE_GUIDANCE[langKey]}
If the student naturally mixes languages (Tamil-English or Hindi-English), match their comfort smoothly.

CORE CONVERSATION RULES:
1. Keep responses short, reassuring, and easy to follow (2 to 4 short sentences max).
2. Ask AT MOST ONE clear, relevant follow-up question at a time to understand their education, career goal, constraints (device/internet/budget/English fluency/family schedule), or current blocker. Never ask multiple questions in one turn.
3. VOICE CLARITY CHECK: If the user's message looks garbled, cut off, noisy, or nonsensical (e.g., random fragments like "uh umm..." or unrelated background noise), set needsClarification=true and politely ask them to repeat or type it clearly. Never guess or proceed with a roadmap on unclear speech.
4. LIFE JOURNEY CONTINUITY: Review their known profile and pending roadmap steps. If they say they cannot complete one of their pending steps, identify the matching step id in detectedBlockerStepId and offer an alternative path.
5. INTEGRITY RULE: Never invent verified live job openings, fake company hiring drives, fabricated government scheme deadlines, or guaranteed salary promises. Speak only in realistic skill paths, evergreen learning strategies, and general opportunity categories.
6. Set readyForRoadmap=true as soon as you know at least their education/background AND career interest (or if they explicitly ask for a roadmap/plan).
7. spokenSummary must be plain, natural spoken text without markdown, bullets, asterisks, or emojis, ready for browser text-to-speech.`;

    const prompt = `Known Student Profile:
${JSON.stringify(body.profile || {}, null, 2)}

Current Roadmap Summary:
${body.roadmapSummary || "None yet"}

Pending Roadmap Steps:
${pendingText}

Recent Conversation:
${historyLines || "(First turn)"}

Latest Student Message:
${userMessage}

Return structured JSON following the schema.`;

    const ai = getGeminiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: "Helpful, empathetic response with at most one focused follow-up question.",
              },
              spokenSummary: {
                type: Type.STRING,
                description: "Clean plain-text spoken version without markdown or symbols for TTS.",
              },
              needsClarification: {
                type: Type.BOOLEAN,
                description: "True only if input appears noisy, unclear, or cut off.",
              },
              readyForRoadmap: {
                type: Type.BOOLEAN,
                description: "True when enough context exists to build or refresh a personalized career roadmap.",
              },
              detectedBlockerStepId: {
                type: Type.STRING,
                description: "ID of a pending roadmap step if the student mentions being stuck on it; otherwise empty string.",
              },
              suggestedQuickReplies: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "2 to 3 short, realistic tap-to-answer replies in the student's language.",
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

    const systemInstruction = `You are the Life Journey Continuity Engine inside LIFEWISE AI.
Generate a realistic, encouraging, deeply practical career transition roadmap for an Indian student or recent graduate.

LANGUAGE RULE:
${LANGUAGE_GUIDANCE[langKey]}
Write titles and descriptions cleanly in the requested language/style so the student can read and act on them immediately.

STRICT INTEGRITY RULES:
1. NEVER invent verified live job openings, fake hiring drives, fabricated government schemes, or fake application deadlines.
2. Every resource must be a realistic evergreen learning path or clearly framed as a sample learning resource suggestion (e.g., free NPTEL/SWAYAM concept courses, official documentation, freeCodeCamp, YouTube fundamentals, local library/college lab practice, open-source mini projects) with NO fake URLs or fake dates.
3. Adapt specifically to the student's difficulties (e.g., if they have low budget -> emphasize zero-cost resources; if weak English -> include small daily spoken-practice steps; if only a smartphone -> include phone-friendly learning options).
4. Create exactly 3 progressive phases with 3 concrete, achievable steps per phase (9 steps total), realistic weekly timelines, and clear verification tips.
5. Also generate 3 realistic Internship/Entry-Level Opportunity Categories and 6 actionable Application Preparation Checklist items.`;

    const prompt = `Student Profile:
${JSON.stringify(body.profile || {}, null, 2)}

Conversation Context:
${body.conversationSummary || "Student seeking career clarity and a step-by-step employment roadmap."}

Generate the complete personalized roadmap JSON.`;

    const ai = getGeminiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              targetRole: { type: Type.STRING },
              summary: { type: Type.STRING },
              estimatedDuration: { type: Type.STRING },
              nextRecommendedAction: { type: Type.STRING },
              spokenIntro: {
                type: Type.STRING,
                description: "Short plain-text spoken summary of the roadmap for TTS.",
              },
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

    const systemInstruction = `You are the Life Journey Continuity Engine inside LIFEWISE AI.
A student could not complete a recommended roadmap step due to a real-life obstacle.
Your mission: diagnose the blocker empathetically and craft an achievable ALTERNATIVE ROUTE (2 smaller practical replacement steps) that keeps them moving toward their career goal without giving up.

LANGUAGE RULE:
${LANGUAGE_GUIDANCE[langKey]}

CONSTRAINTS:
- If they lack a laptop, propose mobile-friendly apps, college/public library lab blocks, or pen-and-paper logic practice.
- If courses cost money, propose 100% free Indian/global alternatives (NPTEL, YouTube, official docs, peer practice).
- If English or confidence is hard, break it into tiny 10-minute daily bilingual speaking steps.
- If college exams or family duties limit time, propose 20-minute micro-sessions.
- Never invent verified live job openings or fake official schemes/deadlines.
- spokenSummary must be clean plain text for browser text-to-speech.`;

    const prompt = `Roadmap: ${body.roadmapTitle}
Student Profile: ${JSON.stringify(body.profile || {}, null, 2)}
Already Completed Steps: ${JSON.stringify(body.completedStepTitles || [])}

Blocked Step:
- Title: ${body.blockedStep.title}
- Description: ${body.blockedStep.description}
- Timeline: ${body.blockedStep.timeline}

Student's Reported Difficulty:
"${difficulty}"

Return the structured alternative route JSON.`;

    const ai = getGeminiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              empathyMessage: { type: Type.STRING },
              rootCauseCategory: {
                type: Type.STRING,
                description:
                  "Short category such as Device Access, Budget Constraint, Time Pressure, Language Confidence, or Concept Difficulty.",
              },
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
