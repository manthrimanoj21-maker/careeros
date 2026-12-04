// @vitest-environment node
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../../server/app";
import { GeminiServiceError, type CareerAiService } from "../../server/gemini";

function createMockAiService(): CareerAiService {
  return {
    discoverCareers: vi.fn(async () => ({
      recommendedStreamOrFocus: "MPC + Applied Computing",
      summary: "Strong fit for systems and AI engineering.",
      paths: [
        {
          title: "Applied AI Systems Engineer",
          fitReason: "Matches your logic and coding strengths.",
          streamOrDegree: "MPC -> B.Tech CSE / AI",
          coreSkills: ["Python", "Data Structures", "APIs"],
          starterProject: "Classroom Energy Simulator",
          horizonTimeline: "2–4 years",
        },
      ],
      immediateNextStep: "Complete one Python loop project this week.",
    })),
    generateWeeklyPlan: vi.fn(async () => ({
      weeklyTheme: "Foundations & First Prototype",
      rationale: "Focused on closing your top Python gap within 8 hours.",
      tasks: [
        {
          dayRange: "Mon – Tue",
          block: "Learn" as const,
          title: "Practice Python functions",
          outcome: "Write 3 clean tested functions",
          estimatedMinutes: 120,
        },
      ],
      agentCheckInQuestion: "Did functions feel natural to write?",
    })),
    generateProjectBlueprint: vi.fn(async () => ({
      title: "Bus Wait-Time Predictor",
      problemStatement: "Students wait without departure clarity.",
      whyItMatters: "Demonstrates real-world API & UI thinking.",
      techStack: ["TypeScript", "React", "Express"],
      milestones: [
        { step: "Define schema", deliverable: "JSON model", hours: 2 },
      ],
      readmeSections: ["Overview", "Setup"],
    })),
    chatWithAgent: vi.fn(async () => ({
      reply: "Focus on finishing Python basics before joining your first hackathon.",
      planAdjustment: "Shift 2 hours on Saturday to your starter script.",
      suggestedActions: [
        {
          label: "Open Skills & Projects",
          targetView: "skills" as const,
          reason: "Track your Python progress",
        },
      ],
    })),
    evaluateMockInterview: vi.fn(async () => ({
      strengths: ["Clear problem framing"],
      improvements: ["Quantify impact with numbers"],
      sampleStrongAnswer: "I built a room simulator tested on 5 schedules.",
      nextQuestion: "How did you test edge cases?",
    })),
  };
}

describe("DishaOS Express API", () => {
  it("returns ok health status and security headers without x-powered-by", async () => {
    const app = createApp({ aiService: createMockAiService() });
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("validates discovery input with Zod and returns 400 on invalid payloads", async () => {
    const app = createApp({ aiService: createMockAiService() });
    const res = await request(app).post("/api/ai/discover").send({
      stage: "invalid_stage",
      strengths: [],
      workStyle: "",
      curiosityPrompt: "hi",
      mathComfort: "high",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid request data.");
    expect(Array.isArray(res.body.details)).toBe(true);
  });

  it("returns structured career discovery output for valid Class 10 request", async () => {
    const mockService = createMockAiService();
    const app = createApp({ aiService: mockService });

    const res = await request(app)
      .post("/api/ai/discover")
      .send({
        stage: "class10",
        strengths: ["Logic & Puzzles", "Coding & Software"],
        workStyle: "Building tangible projects",
        curiosityPrompt: "I like robotics and want to know which stream fits me.",
        mathComfort: "high",
      });

    expect(res.status).toBe(200);
    expect(res.body.recommendedStreamOrFocus).toBe("MPC + Applied Computing");
    expect(res.body.paths).toHaveLength(1);
    expect(mockService.discoverCareers).toHaveBeenCalledTimes(1);
  });

  it("handles weekly plan, project blueprint, agent chat, and mock interview endpoints", async () => {
    const app = createApp({ aiService: createMockAiService() });
    const student = {
      name: "Aarav Sharma",
      stage: "class10",
      targetCareerTitle: "AI & Applied Systems Engineering",
      weeklyHours: 8,
      interests: ["Robotics"],
      completedMilestones: ["Lock Stream"],
      pendingMilestones: ["Python Fluency"],
      knownSkills: ["Algorithmic Thinking"],
      skillGaps: ["Python Programming"],
      activeProjects: ["Smart Classroom Simulator (building)"],
      upcomingDeadlines: ["ATL Marathon (15d left)"],
    };

    const planRes = await request(app).post("/api/ai/weekly-plan").send({ student });
    expect(planRes.status).toBe(200);
    expect(planRes.body.tasks).toHaveLength(1);

    const projectRes = await request(app).post("/api/ai/project-blueprint").send({
      student,
      topicOrInterest: "Bus wait tracker",
      difficulty: "starter",
    });
    expect(projectRes.status).toBe(200);
    expect(projectRes.body.title).toBe("Bus Wait-Time Predictor");

    const agentRes = await request(app).post("/api/ai/agent").send({
      student,
      message: "What should I do this weekend?",
    });
    expect(agentRes.status).toBe(200);
    expect(agentRes.body.suggestedActions[0].targetView).toBe("skills");

    const interviewRes = await request(app).post("/api/ai/mock-interview").send({
      stage: "class10",
      targetCareerTitle: "AI & Applied Systems Engineering",
      question: "Why do you want to choose MPC?",
      studentAnswer: "I enjoy math and building small science prototypes.",
    });
    expect(interviewRes.status).toBe(200);
    expect(interviewRes.body.strengths).toContain("Clear problem framing");
  });

  it("propagates GeminiServiceError cleanly and enforces AI rate limit", async () => {
    const failingService = createMockAiService();
    failingService.chatWithAgent = vi.fn(async () => {
      throw new GeminiServiceError("Gemini API key is not configured on the server.", 503);
    });

    const app = createApp({ aiService: failingService, rateLimitMax: 2 });
    const validBody = {
      student: {
        name: "Aarav",
        stage: "class10",
        targetCareerTitle: "AI Engineering",
        weeklyHours: 8,
        interests: [],
        completedMilestones: [],
        pendingMilestones: [],
        knownSkills: [],
        skillGaps: [],
        activeProjects: [],
        upcomingDeadlines: [],
      },
      message: "Help me start",
    };

    const first = await request(app).post("/api/ai/agent").send(validBody);
    expect(first.status).toBe(503);
    expect(first.body.error).toContain("Gemini API key");

    await request(app).post("/api/ai/agent").send(validBody);
    const third = await request(app).post("/api/ai/agent").send(validBody);
    expect(third.status).toBe(429);
  });
});
