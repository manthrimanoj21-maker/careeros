import { GoogleGenAI, Type } from "@google/genai";
import type {
  AgentChatRequestInput,
  DiscoveryRequestInput,
  MockInterviewRequestInput,
  ProjectBlueprintRequestInput,
  WeeklyPlanRequestInput,
} from "./schemas.js";

const MODEL_NAME = "gemini-4-hydrogen";

export class GeminiServiceError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = "GeminiServiceError";
    this.statusCode = statusCode;
  }
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new GeminiServiceError(
      "Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.",
      503,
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

async function withRetry<T>(operation: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isTransient =
        msg.includes("429") ||
        msg.includes("503") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("ETIMEDOUT");
      if (!isTransient || attempt === maxRetries) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

function parseJsonResponse<T>(rawText: string | undefined, fallbackError: string): T {
  if (!rawText) {
    throw new GeminiServiceError(fallbackError, 502);
  }
  try {
    return JSON.parse(rawText.trim()) as T;
  } catch {
    throw new GeminiServiceError("Received malformed structured output from AI model.", 502);
  }
}

export interface CareerDiscoveryResult {
  recommendedStreamOrFocus: string;
  summary: string;
  paths: Array<{
    title: string;
    fitReason: string;
    streamOrDegree: string;
    coreSkills: string[];
    starterProject: string;
    horizonTimeline: string;
  }>;
  immediateNextStep: string;
}

export interface WeeklyPlanResult {
  weeklyTheme: string;
  rationale: string;
  tasks: Array<{
    dayRange: string;
    block: "Learn" | "Build" | "Opportunity" | "Identity";
    title: string;
    outcome: string;
    estimatedMinutes: number;
  }>;
  agentCheckInQuestion: string;
}

export interface ProjectBlueprintResult {
  title: string;
  problemStatement: string;
  whyItMatters: string;
  techStack: string[];
  milestones: Array<{
    step: string;
    deliverable: string;
    hours: number;
  }>;
  readmeSections: string[];
}

export interface AgentChatResult {
  reply: string;
  planAdjustment: string;
  suggestedActions: Array<{
    label: string;
    targetView: "discover" | "roadmap" | "skills" | "opportunities" | "identity";
    reason: string;
  }>;
}

export interface MockInterviewResult {
  strengths: string[];
  improvements: string[];
  sampleStrongAnswer: string;
  nextQuestion: string;
}

export interface CareerAiService {
  discoverCareers(input: DiscoveryRequestInput): Promise<CareerDiscoveryResult>;
  generateWeeklyPlan(input: WeeklyPlanRequestInput): Promise<WeeklyPlanResult>;
  generateProjectBlueprint(input: ProjectBlueprintRequestInput): Promise<ProjectBlueprintResult>;
  chatWithAgent(input: AgentChatRequestInput): Promise<AgentChatResult>;
  evaluateMockInterview(input: MockInterviewRequestInput): Promise<MockInterviewResult>;
}

export const defaultCareerAiService: CareerAiService = {
  async discoverCareers(input) {
    const ai = getClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Student Stage: ${input.stage}
Strengths: ${input.strengths.join(", ")}
Preferred Work Style: ${input.workStyle}
Math/Analytical Comfort: ${input.mathComfort}
Student's Curiosity Statement: "${input.curiosityPrompt}"

Recommend 3 clear, realistic career paths tailored to an Indian student at the "${input.stage}" stage (if class10, clearly explain Class 11-12 stream choices like MPC, BiPC, MEC, or Diploma + emerging careers). Keep language practical, encouraging, and concrete.`,
        config: {
          systemInstruction:
            "You are DishaOS, an empathetic, structured personal career guide for students from Class 10 through college graduation. Avoid buzzwords. Give concrete next steps.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendedStreamOrFocus: { type: Type.STRING },
              summary: { type: Type.STRING },
              paths: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    fitReason: { type: Type.STRING },
                    streamOrDegree: { type: Type.STRING },
                    coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                    starterProject: { type: Type.STRING },
                    horizonTimeline: { type: Type.STRING },
                  },
                  required: [
                    "title",
                    "fitReason",
                    "streamOrDegree",
                    "coreSkills",
                    "starterProject",
                    "horizonTimeline",
                  ],
                },
              },
              immediateNextStep: { type: Type.STRING },
            },
            required: [
              "recommendedStreamOrFocus",
              "summary",
              "paths",
              "immediateNextStep",
            ],
          },
        },
      }),
    );

    return parseJsonResponse<CareerDiscoveryResult>(
      response.text,
      "Failed to generate career discovery recommendations.",
    );
  },

  async generateWeeklyPlan(input) {
    const ai = getClient();
    const { student, focusOverride } = input;
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate a realistic 7-day career action plan within ${student.weeklyHours} hours/week.
Student: ${student.name}
Stage: ${student.stage}
Target Career: ${student.targetCareerTitle}
Completed Milestones: ${student.completedMilestones.join("; ") || "None yet"}
Pending Milestones: ${student.pendingMilestones.join("; ") || "None"}
Known Skills: ${student.knownSkills.join(", ") || "Beginner"}
Priority Skill Gaps: ${student.skillGaps.join(", ") || "None"}
Active Projects: ${student.activeProjects.join(", ") || "None yet"}
Upcoming Opportunity Deadlines: ${student.upcomingDeadlines.join("; ") || "None tracked"}
${focusOverride ? `Student's Specific Request for This Week: "${focusOverride}"` : ""}

Return 5 focused tasks spanning Learn, Build, Opportunity, and Identity blocks whose total minutes fit comfortably inside ${student.weeklyHours * 60} minutes.`,
        config: {
          systemInstruction:
            "You are the Personal AI Career Agent connecting learning, project building, opportunities, and career readiness into one weekly plan.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              weeklyTheme: { type: Type.STRING },
              rationale: { type: Type.STRING },
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayRange: { type: Type.STRING },
                    block: {
                      type: Type.STRING,
                      enum: ["Learn", "Build", "Opportunity", "Identity"],
                    },
                    title: { type: Type.STRING },
                    outcome: { type: Type.STRING },
                    estimatedMinutes: { type: Type.INTEGER },
                  },
                  required: ["dayRange", "block", "title", "outcome", "estimatedMinutes"],
                },
              },
              agentCheckInQuestion: { type: Type.STRING },
            },
            required: ["weeklyTheme", "rationale", "tasks", "agentCheckInQuestion"],
          },
        },
      }),
    );

    return parseJsonResponse<WeeklyPlanResult>(
      response.text,
      "Failed to generate weekly action plan.",
    );
  },

  async generateProjectBlueprint(input) {
    const ai = getClient();
    const { student, topicOrInterest, difficulty } = input;
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Create a portfolio project blueprint for:
Student Stage: ${student.stage}
Target Career: ${student.targetCareerTitle}
Known Skills: ${student.knownSkills.join(", ") || "Foundations"}
Skill Gaps to Practice: ${student.skillGaps.join(", ") || "Core fundamentals"}
Topic/Interest: "${topicOrInterest}"
Difficulty Tier: ${difficulty}

Provide a clear problem statement, 4 concrete build milestones, appropriate stack, and GitHub README sections.`,
        config: {
          systemInstruction:
            "You design practical, real-world student portfolio projects that bridge skill gaps and showcase proof of work on GitHub.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              problemStatement: { type: Type.STRING },
              whyItMatters: { type: Type.STRING },
              techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    step: { type: Type.STRING },
                    deliverable: { type: Type.STRING },
                    hours: { type: Type.INTEGER },
                  },
                  required: ["step", "deliverable", "hours"],
                },
              },
              readmeSections: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              "title",
              "problemStatement",
              "whyItMatters",
              "techStack",
              "milestones",
              "readmeSections",
            ],
          },
        },
      }),
    );

    return parseJsonResponse<ProjectBlueprintResult>(
      response.text,
      "Failed to generate project blueprint.",
    );
  },

  async chatWithAgent(input) {
    const ai = getClient();
    const { student, message, history = [] } = input;
    const historyTranscript = history
      .slice(-6)
      .map((item) => `${item.role === "user" ? "Student" : "Agent"}: ${item.content}`)
      .join("\n");

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Student Context:
- Name: ${student.name}
- Stage: ${student.stage}
- Goal: ${student.targetCareerTitle}
- Weekly Availability: ${student.weeklyHours} hrs/week
- Completed Milestones: ${student.completedMilestones.join(", ") || "None"}
- Next Pending Milestones: ${student.pendingMilestones.slice(0, 3).join(", ") || "None"}
- Known Skills: ${student.knownSkills.join(", ") || "Beginner"}
- Skill Gaps: ${student.skillGaps.join(", ") || "None"}
- Active Projects: ${student.activeProjects.join(", ") || "None"}
- Upcoming Deadlines: ${student.upcomingDeadlines.join(", ") || "None"}

Recent Conversation:
${historyTranscript || "New session"}

Student Message: "${message}"

Respond as their personal AI career agent. Keep the student in control, explain trade-offs clearly, reference their actual gaps/milestones/deadlines, and suggest up to 2 concrete workspace actions.`,
        config: {
          systemInstruction:
            "You are DishaOS Career Agent. You connect every part of a student's journey (discovery, roadmap, skills, projects, opportunities, identity) into calm, step-by-step clarity.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              planAdjustment: { type: Type.STRING },
              suggestedActions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    targetView: {
                      type: Type.STRING,
                      enum: ["discover", "roadmap", "skills", "opportunities", "identity"],
                    },
                    reason: { type: Type.STRING },
                  },
                  required: ["label", "targetView", "reason"],
                },
              },
            },
            required: ["reply", "planAdjustment", "suggestedActions"],
          },
        },
      }),
    );

    return parseJsonResponse<AgentChatResult>(
      response.text,
      "Failed to receive guidance from Career Agent.",
    );
  },

  async evaluateMockInterview(input) {
    const ai = getClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Evaluate a student's mock interview response.
Student Stage: ${input.stage}
Target Role/Path: ${input.targetCareerTitle}
Question Asked: "${input.question}"
Student's Answer: "${input.studentAnswer}"

Give 2 specific strengths, 2 concrete improvements, a concise model answer calibrated for a ${input.stage} student, and 1 relevant follow-up question.`,
        config: {
          systemInstruction:
            "You are a supportive, realistic mentor conducting stage-appropriate career and technical mock interviews.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
              sampleStrongAnswer: { type: Type.STRING },
              nextQuestion: { type: Type.STRING },
            },
            required: ["strengths", "improvements", "sampleStrongAnswer", "nextQuestion"],
          },
        },
      }),
    );

    return parseJsonResponse<MockInterviewResult>(
      response.text,
      "Failed to evaluate mock interview answer.",
    );
  },
};
