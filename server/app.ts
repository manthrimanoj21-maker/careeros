import express, { type NextFunction, type Request, type Response } from "express";
import { ZodError } from "zod";
import {
  defaultCareerAiService,
  GeminiServiceError,
  type CareerAiService,
} from "./gemini.js";
import {
  agentChatRequestSchema,
  discoveryRequestSchema,
  mockInterviewRequestSchema,
  projectBlueprintRequestSchema,
  weeklyPlanRequestSchema,
} from "./schemas.js";

interface RateBucket {
  count: number;
  resetAt: number;
}

export interface CreateAppOptions {
  aiService?: CareerAiService;
  rateLimitMax?: number;
}

export function createApp(options: CreateAppOptions = {}): express.Express {
  const aiService = options.aiService ?? defaultCareerAiService;
  const rateLimitMax = options.rateLimitMax ?? 30;
  const rateBuckets = new Map<string, RateBucket>();

  const app = express();
  app.disable("x-powered-by");

  // Security headers compatible with iframe previews
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=()",
    );
    next();
  });

  app.use(express.json({ limit: "64kb" }));

  // Simple sliding-window rate limiter for AI endpoints
  const aiRateLimiter = (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || "local";
    const now = Date.now();
    const existing = rateBuckets.get(key);
    if (!existing || now >= existing.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
      next();
      return;
    }
    if (existing.count >= rateLimitMax) {
      res.status(429).json({
        error: "Rate limit exceeded. Please wait a minute before sending more AI requests.",
      });
      return;
    }
    existing.count += 1;
    next();
  };

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      service: "DishaOS API",
      timestamp: new Date().toISOString(),
    });
  });

  app.post("/api/ai/discover", aiRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = discoveryRequestSchema.parse(req.body);
      const result = await aiService.discoverCareers(payload);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/ai/weekly-plan", aiRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = weeklyPlanRequestSchema.parse(req.body);
      const result = await aiService.generateWeeklyPlan(payload);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/ai/project-blueprint", aiRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = projectBlueprintRequestSchema.parse(req.body);
      const result = await aiService.generateProjectBlueprint(payload);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/ai/agent", aiRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = agentChatRequestSchema.parse(req.body);
      const result = await aiService.chatWithAgent(payload);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/ai/mock-interview", aiRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = mockInterviewRequestSchema.parse(req.body);
      const result = await aiService.evaluateMockInterview(payload);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  // Centralized error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      res.status(400).json({
        error: "Invalid request data.",
        details: err.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      });
      return;
    }

    if (err instanceof GeminiServiceError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }

    const message = err instanceof Error ? err.message : "Internal server error";
    if (message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED")) {
      res.status(400).json({
        error: "Invalid Gemini API key. Please verify GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    res.status(500).json({ error: "Unable to process request right now. Please try again." });
  });

  return app;
}
