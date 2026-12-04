import type { StudentContextInput } from "../../server/schemas";
import { CAREER_TRACKS, OPPORTUNITIES } from "../data/careerData";
import type {
  CareerSkill,
  CareerTrack,
  OpportunityCategory,
  OpportunityItem,
  RoadmapMilestone,
  StudentProfileState,
} from "../types/career";

export interface RoadmapProgressSummary {
  completed: number;
  total: number;
  percentage: number;
  nextMilestone: RoadmapMilestone | null;
}

export interface SkillGapSummary {
  metSkills: CareerSkill[];
  gapSkills: CareerSkill[];
  readinessPercent: number;
  prioritySkill: CareerSkill | null;
}

export interface ReadinessCheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface NextBestAction {
  title: string;
  reason: string;
  targetView: "discover" | "roadmap" | "skills" | "opportunities" | "identity";
  ctaLabel: string;
}

export function getTrackById(trackId: string): CareerTrack {
  return CAREER_TRACKS.find((track) => track.id === trackId) ?? CAREER_TRACKS[0];
}

export function calculateRoadmapProgress(
  track: CareerTrack,
  completedMilestoneIds: string[],
): RoadmapProgressSummary {
  const total = track.milestones.length;
  if (total === 0) {
    return { completed: 0, total: 0, percentage: 0, nextMilestone: null };
  }
  const completedSet = new Set(completedMilestoneIds);
  const completed = track.milestones.filter((m) => completedSet.has(m.id)).length;
  const percentage = Math.round((completed / total) * 100);
  const nextMilestone = track.milestones.find((m) => !completedSet.has(m.id)) ?? null;
  return { completed, total, percentage, nextMilestone };
}

export function computeSkillGaps(
  track: CareerTrack,
  acquiredSkillIds: string[],
): SkillGapSummary {
  const acquiredSet = new Set(acquiredSkillIds);
  const metSkills = track.skills.filter((skill) => acquiredSet.has(skill.id));
  const gapSkills = track.skills.filter((skill) => !acquiredSet.has(skill.id));
  const total = track.skills.length;
  const readinessPercent = total === 0 ? 100 : Math.round((metSkills.length / total) * 100);
  const prioritySkill = gapSkills[0] ?? null;
  return { metSkills, gapSkills, readinessPercent, prioritySkill };
}

export function filterOpportunities(
  opportunities: OpportunityItem[],
  options: {
    stageFilter: "all" | StudentProfileState["stage"];
    categoryFilter: "All" | OpportunityCategory;
    searchQuery: string;
  },
): OpportunityItem[] {
  const normalizedQuery = options.searchQuery.trim().toLowerCase();
  return opportunities
    .filter((item) => {
      if (
        options.stageFilter !== "all" &&
        !item.eligibleStages.includes(options.stageFilter)
      ) {
        return false;
      }
      if (
        options.categoryFilter !== "All" &&
        item.category !== options.categoryFilter
      ) {
        return false;
      }
      if (normalizedQuery.length > 0) {
        const haystack = `${item.title} ${item.organizer} ${item.eligibilityNote}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export function evaluateReadinessChecklist(
  student: StudentProfileState,
): ReadinessCheckItem[] {
  const track = getTrackById(student.targetTrackId);
  const roadmap = calculateRoadmapProgress(track, student.completedMilestoneIds);
  const skills = computeSkillGaps(track, student.acquiredSkillIds);
  const activeApps = Object.values(student.applications).filter(
    (status) => status === "applied" || status === "selected" || status === "preparing",
  ).length;
  const hasProject = student.projects.length > 0;

  return [
    {
      id: "chk-goal",
      label: "Career Path & Stream Locked",
      passed: Boolean(student.targetTrackId),
      detail: `${track.title} (${track.streamAfter10th})`,
    },
    {
      id: "chk-roadmap",
      label: "Roadmap Momentum Started",
      passed: roadmap.completed >= 1,
      detail: `${roadmap.completed} of ${roadmap.total} milestones completed`,
    },
    {
      id: "chk-skills",
      label: "Core Foundation Skills Verified",
      passed: skills.metSkills.length >= 2,
      detail: `${skills.metSkills.length} of ${track.skills.length} track skills acquired`,
    },
    {
      id: "chk-project",
      label: "Hands-On Project in Progress or Shipped",
      passed: hasProject,
      detail: hasProject
        ? `${student.projects.length} project blueprint active`
        : "No project started yet",
    },
    {
      id: "chk-opp",
      label: "Active Opportunity Pipeline",
      passed: activeApps >= 1,
      detail: `${activeApps} opportunity tracked or applied`,
    },
    {
      id: "chk-interview",
      label: "Interview Readiness Practiced",
      passed: student.mockInterviewsCompleted >= 1,
      detail: `${student.mockInterviewsCompleted} mock session(s) completed`,
    },
  ];
}

export function getNextBestAction(student: StudentProfileState): NextBestAction {
  const track = getTrackById(student.targetTrackId);
  const roadmap = calculateRoadmapProgress(track, student.completedMilestoneIds);
  const skillGaps = computeSkillGaps(track, student.acquiredSkillIds);

  if (student.completedMilestoneIds.length === 0 && roadmap.nextMilestone) {
    return {
      title: `Start Milestone 1: ${roadmap.nextMilestone.title}`,
      reason:
        "Locking your first milestone gives your weekly learning and projects a clear direction.",
      targetView: "roadmap",
      ctaLabel: "Open Roadmap",
    };
  }

  if (skillGaps.prioritySkill) {
    return {
      title: `Close Top Skill Gap: ${skillGaps.prioritySkill.name}`,
      reason: `Recommended next step on your ${track.title} track before applying to upcoming opportunities.`,
      targetView: "skills",
      ctaLabel: "Practice Skill",
    };
  }

  if (student.projects.length === 0) {
    return {
      title: "Generate Your First Portfolio Project Blueprint",
      reason: "Proof-of-work projects separate applicants from tutorial-only learners.",
      targetView: "skills",
      ctaLabel: "Plan a Project",
    };
  }

  const urgentEligible = filterOpportunities(OPPORTUNITIES, {
    stageFilter: student.stage,
    categoryFilter: "All",
    searchQuery: "",
  }).find((opp) => !student.applications[opp.id]);

  if (urgentEligible) {
    return {
      title: `Review Deadline: ${urgentEligible.title}`,
      reason: `Eligible for your stage with ${urgentEligible.daysLeft} day(s) remaining.`,
      targetView: "opportunities",
      ctaLabel: "View Opportunity",
    };
  }

  return {
    title: "Run a Stage-Calibrated Mock Interview",
    reason: "Practice explaining your project decisions clearly in 90 seconds.",
    targetView: "identity",
    ctaLabel: "Practice Interview",
  };
}

export function sanitizeExternalUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) {
    return null;
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function buildStudentAiContext(student: StudentProfileState): StudentContextInput {
  const track = getTrackById(student.targetTrackId);
  const acquiredSet = new Set(student.acquiredSkillIds);
  const completedSet = new Set(student.completedMilestoneIds);

  const upcomingDeadlines = OPPORTUNITIES.filter(
    (opp) => opp.eligibleStages.includes(student.stage) && opp.daysLeft <= 45,
  )
    .slice(0, 4)
    .map((opp) => `${opp.title} (${opp.daysLeft}d left)`);

  return {
    name: student.name,
    stage: student.stage,
    targetCareerTitle: track.title,
    weeklyHours: student.weeklyHours,
    interests: student.interests,
    completedMilestones: track.milestones
      .filter((m) => completedSet.has(m.id))
      .map((m) => m.title),
    pendingMilestones: track.milestones
      .filter((m) => !completedSet.has(m.id))
      .map((m) => m.title),
    knownSkills: track.skills
      .filter((s) => acquiredSet.has(s.id))
      .map((s) => s.name),
    skillGaps: track.skills
      .filter((s) => !acquiredSet.has(s.id))
      .map((s) => s.name),
    activeProjects: student.projects.map((p) => `${p.title} (${p.status})`),
    upcomingDeadlines,
  };
}
