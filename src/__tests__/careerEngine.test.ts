import { describe, expect, it } from "vitest";
import { CAREER_TRACKS, DEMO_PERSONAS, OPPORTUNITIES } from "../data/careerData";
import {
  buildStudentAiContext,
  calculateRoadmapProgress,
  computeSkillGaps,
  evaluateReadinessChecklist,
  filterOpportunities,
  getNextBestAction,
  getTrackById,
  sanitizeExternalUrl,
} from "../lib/careerEngine";

describe("careerEngine", () => {
  it("calculates roadmap completion percentage and identifies the next pending milestone", () => {
    const track = getTrackById("ai-robotics");
    const result = calculateRoadmapProgress(track, ["ai-m1", "ai-m2"]);

    expect(result.completed).toBe(2);
    expect(result.total).toBe(track.milestones.length);
    expect(result.percentage).toBe(Math.round((2 / track.milestones.length) * 100));
    expect(result.nextMilestone?.id).toBe("ai-m3");
  });

  it("handles empty milestones gracefully without division by zero", () => {
    const emptyTrack = { ...CAREER_TRACKS[0], milestones: [] };
    const result = calculateRoadmapProgress(emptyTrack, []);
    expect(result.percentage).toBe(0);
    expect(result.nextMilestone).toBeNull();
  });

  it("computes skill gaps and identifies priority skill", () => {
    const track = getTrackById("ai-robotics");
    const gaps = computeSkillGaps(track, ["sk-logic"]);

    expect(gaps.metSkills.map((s) => s.id)).toEqual(["sk-logic"]);
    expect(gaps.gapSkills.length).toBe(track.skills.length - 1);
    expect(gaps.prioritySkill?.id).toBe("sk-python");
  });

  it("filters opportunities by student stage, category, and search text sorted by urgency", () => {
    const class10Opps = filterOpportunities(OPPORTUNITIES, {
      stageFilter: "class10",
      categoryFilter: "All",
      searchQuery: "",
    });
    expect(class10Opps.length).toBeGreaterThan(0);
    expect(class10Opps.every((opp) => opp.eligibleStages.includes("class10"))).toBe(true);
    for (let i = 1; i < class10Opps.length; i++) {
      expect(class10Opps[i].daysLeft).toBeGreaterThanOrEqual(class10Opps[i - 1].daysLeft);
    }

    const searchMatches = filterOpportunities(OPPORTUNITIES, {
      stageFilter: "all",
      categoryFilter: "Hackathon",
      searchQuery: "promptwars",
    });
    expect(searchMatches).toHaveLength(1);
    expect(searchMatches[0].id).toBe("opp-promptwars");
  });

  it("recommends starting milestone 1 when student has zero completed milestones", () => {
    const freshStudent = {
      ...DEMO_PERSONAS[0],
      completedMilestoneIds: [],
    };
    const next = getNextBestAction(freshStudent);
    expect(next.targetView).toBe("roadmap");
    expect(next.title).toContain("Start Milestone 1");
  });

  it("evaluates all 6 readiness criteria accurately", () => {
    const checks = evaluateReadinessChecklist(DEMO_PERSONAS[1]);
    expect(checks).toHaveLength(6);
    expect(checks.every((c) => typeof c.passed === "boolean" && c.detail.length > 0)).toBe(true);
  });

  it("sanitizes unsafe URLs and preserves valid http/https links", () => {
    expect(sanitizeExternalUrl("https://github.com/example/repo")).toBe(
      "https://github.com/example/repo",
    );
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeExternalUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeExternalUrl("not-a-url")).toBeNull();
  });

  it("builds synced AI context containing milestones, gaps, and deadlines", () => {
    const context = buildStudentAiContext(DEMO_PERSONAS[0]);
    expect(context.name).toBe("Aarav Sharma");
    expect(context.stage).toBe("class10");
    expect(context.completedMilestones.length).toBe(1);
    expect(context.skillGaps.length).toBeGreaterThan(0);
    expect(context.upcomingDeadlines.length).toBeGreaterThan(0);
  });
});
