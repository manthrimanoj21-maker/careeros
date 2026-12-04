import { z } from "zod";

export const studentStageSchema = z.enum([
  "class10",
  "intermediate",
  "undergrad",
  "finalyear",
]);

export const studentContextSchema = z.object({
  name: z.string().trim().min(1).max(80),
  stage: studentStageSchema,
  targetCareerTitle: z.string().trim().min(1).max(120),
  weeklyHours: z.number().min(2).max(60),
  interests: z.array(z.string().trim().min(1).max(60)).max(12),
  completedMilestones: z.array(z.string().trim().max(120)).max(50),
  pendingMilestones: z.array(z.string().trim().max(120)).max(50),
  knownSkills: z.array(z.string().trim().max(60)).max(30),
  skillGaps: z.array(z.string().trim().max(60)).max(30),
  activeProjects: z.array(z.string().trim().max(100)).max(20),
  upcomingDeadlines: z.array(z.string().trim().max(140)).max(20),
});

export const discoveryRequestSchema = z.object({
  stage: studentStageSchema,
  strengths: z.array(z.string().trim().min(1).max(80)).min(1).max(8),
  workStyle: z.string().trim().min(1).max(120),
  curiosityPrompt: z.string().trim().min(3).max(600),
  mathComfort: z.enum(["low", "medium", "high"]),
});

export const weeklyPlanRequestSchema = z.object({
  student: studentContextSchema,
  focusOverride: z.string().trim().max(300).optional(),
});

export const projectBlueprintRequestSchema = z.object({
  student: studentContextSchema,
  topicOrInterest: z.string().trim().min(2).max(200),
  difficulty: z.enum(["starter", "intermediate", "hackathon"]),
});

export const agentChatRequestSchema = z.object({
  student: studentContextSchema,
  message: z.string().trim().min(1).max(1000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(2000),
      }),
    )
    .max(12)
    .optional(),
});

export const mockInterviewRequestSchema = z.object({
  stage: studentStageSchema,
  targetCareerTitle: z.string().trim().min(1).max(120),
  question: z.string().trim().min(5).max(400),
  studentAnswer: z.string().trim().min(5).max(2500),
});

export type StudentStageInput = z.infer<typeof studentStageSchema>;
export type StudentContextInput = z.infer<typeof studentContextSchema>;
export type DiscoveryRequestInput = z.infer<typeof discoveryRequestSchema>;
export type WeeklyPlanRequestInput = z.infer<typeof weeklyPlanRequestSchema>;
export type ProjectBlueprintRequestInput = z.infer<typeof projectBlueprintRequestSchema>;
export type AgentChatRequestInput = z.infer<typeof agentChatRequestSchema>;
export type MockInterviewRequestInput = z.infer<typeof mockInterviewRequestSchema>;
