export type StudentStage = "class10" | "intermediate" | "undergrad" | "finalyear";

export type WorkspaceView =
  | "overview"
  | "discover"
  | "roadmap"
  | "skills"
  | "opportunities"
  | "identity";

export type ApplicationStatus = "saved" | "preparing" | "applied" | "selected";

export type OpportunityCategory = "Hackathon" | "Scholarship" | "Internship" | "Competition";

export interface RoadmapMilestone {
  id: string;
  phase: "Foundation" | "Skill Building" | "Proof of Work" | "Launch";
  stageRelevance: StudentStage[];
  title: string;
  description: string;
  estimatedWeeks: number;
  alternativePath?: string;
}

export interface CareerSkill {
  id: string;
  name: string;
  category: "Foundation" | "Technical" | "Applied" | "Professional";
  resourceTitle: string;
  resourcePlatform: string;
  dailyPracticeTask: string;
}

export interface CareerTrack {
  id: string;
  title: string;
  streamAfter10th: string;
  degreeOptions: string[];
  summary: string;
  emergingRoles: string[];
  alternativePathways: string[];
  milestones: RoadmapMilestone[];
  skills: CareerSkill[];
  interviewQuestions: Record<StudentStage, string[]>;
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  eligibleStages: StudentStage[];
  deadlineDate: string;
  daysLeft: number;
  mode: "Online" | "In Person" | "Hybrid";
  eligibilityNote: string;
  actionTip: string;
  url: string;
}

export interface StudentProject {
  id: string;
  title: string;
  problemStatement: string;
  techStack: string[];
  status: "planned" | "building" | "shipped";
  completedSteps: number;
  totalSteps: number;
  githubUrl?: string;
  milestones: Array<{
    step: string;
    deliverable: string;
    hours: number;
  }>;
  readmeSections: string[];
}

export interface WeeklyPlanTask {
  dayRange: string;
  block: "Learn" | "Build" | "Opportunity" | "Identity";
  title: string;
  outcome: string;
  estimatedMinutes: number;
  done?: boolean;
}

export interface WeeklyPlanData {
  weeklyTheme: string;
  rationale: string;
  tasks: WeeklyPlanTask[];
  agentCheckInQuestion: string;
  generatedAt: string;
}

export interface AgentMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  planAdjustment?: string;
  suggestedActions?: Array<{
    label: string;
    targetView: Exclude<WorkspaceView, "overview">;
    reason: string;
  }>;
}

export interface CareerDiscoveryResponse {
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

export interface MockInterviewEvaluation {
  strengths: string[];
  improvements: string[];
  sampleStrongAnswer: string;
  nextQuestion: string;
}

export interface StudentProfileState {
  id: string;
  name: string;
  city: string;
  stage: StudentStage;
  weeklyHours: number;
  targetTrackId: string;
  interests: string[];
  bioGoal: string;
  completedMilestoneIds: string[];
  acquiredSkillIds: string[];
  projects: StudentProject[];
  applications: Record<string, ApplicationStatus>;
  resumeHighlights: string[];
  mockInterviewsCompleted: number;
  weeklyPlan: WeeklyPlanData;
}
