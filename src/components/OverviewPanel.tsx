import { ArrowRight, CheckCircle2, Circle, RefreshCw } from "lucide-react";
import { useState } from "react";
import { STAGE_METADATA } from "../data/careerData";
import {
  calculateRoadmapProgress,
  computeSkillGaps,
  evaluateReadinessChecklist,
  getNextBestAction,
  getTrackById,
} from "../lib/careerEngine";
import type { StudentProfileState, WorkspaceView } from "../types/career";

interface OverviewPanelProps {
  student: StudentProfileState;
  isGeneratingPlan: boolean;
  onNavigate: (view: WorkspaceView) => void;
  onToggleWeeklyTask: (index: number) => void;
  onRegenerateWeeklyPlan: (focusOverride?: string) => Promise<void>;
  onOpenAgent: () => void;
}

export function OverviewPanel({
  student,
  isGeneratingPlan,
  onNavigate,
  onToggleWeeklyTask,
  onRegenerateWeeklyPlan,
  onOpenAgent,
}: OverviewPanelProps) {
  const [focusNote, setFocusNote] = useState("");
  const track = getTrackById(student.targetTrackId);
  const roadmap = calculateRoadmapProgress(track, student.completedMilestoneIds);
  const skillGaps = computeSkillGaps(track, student.acquiredSkillIds);
  const nextAction = getNextBestAction(student);
  const readiness = evaluateReadinessChecklist(student);
  const stageMeta = STAGE_METADATA[student.stage];

  const completedTasks = student.weeklyPlan.tasks.filter((t) => t.done).length;
  const totalMinutes = student.weeklyPlan.tasks.reduce(
    (sum, item) => sum + item.estimatedMinutes,
    0,
  );

  const handlePlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRegenerateWeeklyPlan(focusNote.trim() || undefined);
  };

  return (
    <div className="space-y-8">
      {/* Primary Journey Banner */}
      <section
        aria-labelledby="overview-heading"
        className="bg-white border border-slate-200 rounded-lg p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              {stageMeta.label} · {student.city} · {student.weeklyHours} hrs/week available
            </p>
            <h1
              id="overview-heading"
              className="text-2xl font-semibold tracking-tight text-slate-900"
              style={{ textWrap: "balance" }}
            >
              {student.name}&apos;s Career Plan: {track.title}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">{student.bioGoal}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAgent}
              className="px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Ask Career Agent
            </button>
            <button
              type="button"
              onClick={() => onNavigate(nextAction.targetView)}
              className="px-4 py-2 min-h-[40px] text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            >
              {nextAction.ctaLabel}
            </button>
          </div>
        </div>

        {/* 4-column structured metrics strip */}
        <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500">Roadmap Progress</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {roadmap.completed}/{roadmap.total}
            </p>
            <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
              {roadmap.percentage}% milestones done
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Skill Readiness</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {skillGaps.metSkills.length}/{track.skills.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              {skillGaps.prioritySkill
                ? `Next: ${skillGaps.prioritySkill.name}`
                : "All track skills verified"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Active Projects</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {student.projects.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              {student.projects[0]?.title || "Start a starter blueprint"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Tracked Applications</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {Object.keys(student.applications).length}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              {student.mockInterviewsCompleted} mock interview(s) done
            </p>
          </div>
        </div>
      </section>

      {/* Recommended Next Best Step */}
      <section
        aria-labelledby="next-action-heading"
        className="bg-slate-900 text-white rounded-lg p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-300">
            Recommended Next Step · Connected from your current gaps
          </p>
          <h2 id="next-action-heading" className="text-lg font-semibold text-white">
            {nextAction.title}
          </h2>
          <p className="text-sm text-slate-300">{nextAction.reason}</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(nextAction.targetView)}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-slate-900 bg-white hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span>{nextAction.ctaLabel}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </section>

      {/* 2-Column Split: Block 8 Weekly Action Plan + Readiness Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Weekly Career Action Plan */}
        <section
          aria-labelledby="weekly-plan-heading"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Personal AI Action Plan · {completedTasks}/{student.weeklyPlan.tasks.length} completed ·{" "}
                <span className="font-mono tabular-nums">{Math.round(totalMinutes / 60)}h</span> total
              </p>
              <h2 id="weekly-plan-heading" className="mt-1 text-lg font-semibold text-slate-900">
                {student.weeklyPlan.weeklyTheme}
              </h2>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            {student.weeklyPlan.rationale}
          </p>

          <ul className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {student.weeklyPlan.tasks.map((task, idx) => (
              <li key={`${task.title}-${idx}`} className="py-3.5">
                <button
                  type="button"
                  onClick={() => onToggleWeeklyTask(idx)}
                  aria-pressed={Boolean(task.done)}
                  className="w-full text-left flex items-start gap-3 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 rounded"
                >
                  {task.done ? (
                    <CheckCircle2
                      className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="w-5 h-5 text-slate-400 group-hover:text-blue-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-sm font-medium ${
                          task.done ? "line-through text-slate-500" : "text-slate-900"
                        }`}
                      >
                        {task.title}
                      </span>
                      <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
                        {task.dayRange} · {task.block} · {task.estimatedMinutes}m
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{task.outcome}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>

          <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
            <p className="text-xs font-medium text-slate-500">Agent Check-In</p>
            <p className="mt-1 text-sm text-slate-800">
              {student.weeklyPlan.agentCheckInQuestion}
            </p>
          </div>

          <form onSubmit={handlePlanSubmit} className="flex flex-col sm:flex-row gap-3 pt-1">
            <label htmlFor="weekly-focus-input" className="sr-only">
              Adjust this week&apos;s focus before regenerating plan
            </label>
            <input
              id="weekly-focus-input"
              type="text"
              value={focusNote}
              onChange={(e) => setFocusNote(e.target.value)}
              placeholder="Optional focus (e.g., I have exams, limit coding to 4 hrs)"
              className="flex-1 min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
            />
            <button
              type="submit"
              disabled={isGeneratingPlan}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <RefreshCw
                className={`w-4 h-4 ${isGeneratingPlan ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{isGeneratingPlan ? "Updating Plan..." : "Regenerate Weekly Plan"}</span>
            </button>
          </form>
        </section>

        {/* Right: Connected Career Readiness Checklist */}
        <section
          aria-labelledby="readiness-heading"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4"
        >
          <div>
            <p className="text-xs font-medium text-slate-500">Connected Blocks 1–7</p>
            <h2 id="readiness-heading" className="mt-1 text-lg font-semibold text-slate-900">
              Career Readiness Criteria
            </h2>
          </div>

          <ul className="divide-y divide-slate-200 border-t border-slate-200">
            {readiness.map((item) => (
              <li key={item.id} className="py-3 flex items-start gap-3">
                {item.passed ? (
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                    aria-label="Verified"
                  />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" aria-label="Pending" />
                )}
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.label}</p>
                  <p className="text-xs text-slate-600">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate("discover")}
              className="px-3 py-2 min-h-[40px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
            >
              Explore Streams & Careers
            </button>
            <button
              type="button"
              onClick={() => onNavigate("opportunities")}
              className="px-3 py-2 min-h-[40px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
            >
              Browse Deadlines
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
