import {
  Briefcase,
  Compass,
  FolderGit2,
  LayoutDashboard,
  Map as MapIcon,
  Menu,
  MessageSquare,
  UserCheck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { CareerAgentDrawer } from "./components/CareerAgentDrawer";
import { DiscoverPanel } from "./components/DiscoverPanel";
import { IdentityInterviewPanel } from "./components/IdentityInterviewPanel";
import { OpportunitiesPanel } from "./components/OpportunitiesPanel";
import { OverviewPanel } from "./components/OverviewPanel";
import { RoadmapPanel } from "./components/RoadmapPanel";
import { SkillsProjectsPanel } from "./components/SkillsProjectsPanel";
import { DEMO_PERSONAS, STAGE_METADATA } from "./data/careerData";
import { requestWeeklyPlan } from "./lib/apiClient";
import { buildStudentAiContext } from "./lib/careerEngine";
import type {
  ApplicationStatus,
  StudentProfileState,
  StudentProject,
  StudentStage,
  WorkspaceView,
} from "./types/career";

const STORAGE_KEY = "dishaos_student_state_v1";

const NAV_ITEMS: Array<{
  id: WorkspaceView;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview & Plan", icon: LayoutDashboard },
  { id: "discover", label: "Career Discovery", icon: Compass },
  { id: "roadmap", label: "Career Roadmap", icon: MapIcon },
  { id: "skills", label: "Skills & Projects", icon: FolderGit2 },
  { id: "opportunities", label: "Opportunities", icon: Briefcase },
  { id: "identity", label: "Identity & Interview", icon: UserCheck },
];

function loadInitialStudent(): StudentProfileState {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as StudentProfileState;
      if (parsed && typeof parsed.name === "string" && parsed.weeklyPlan) {
        return parsed;
      }
    }
  } catch {
    // Fall back to default Class 10 demo journey cleanly
  }
  return DEMO_PERSONAS[0];
}

export default function App() {
  const [student, setStudent] = useState<StudentProfileState>(loadInitialStudent);
  const [activeView, setActiveView] = useState<WorkspaceView>("overview");
  const [isAgentOpen, setIsAgentOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(student));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }, [student]);

  const activeNavMeta = NAV_ITEMS.find((item) => item.id === activeView) ?? NAV_ITEMS[0];

  const handleStageChange = (stage: StudentStage) => {
    setStudent((prev) => ({ ...prev, stage }));
  };

  const handleLoadPersona = (personaId: string) => {
    const found = DEMO_PERSONAS.find((p) => p.id === personaId);
    if (found) {
      setStudent(found);
      setErrorBanner(null);
    }
  };

  const handleToggleWeeklyTask = (index: number) => {
    setStudent((prev) => ({
      ...prev,
      weeklyPlan: {
        ...prev.weeklyPlan,
        tasks: prev.weeklyPlan.tasks.map((task, idx) =>
          idx === index ? { ...task, done: !task.done } : task,
        ),
      },
    }));
  };

  const handleRegenerateWeeklyPlan = async (focusOverride?: string) => {
    setIsGeneratingPlan(true);
    setErrorBanner(null);
    try {
      const nextPlan = await requestWeeklyPlan({
        student: buildStudentAiContext(student),
        focusOverride,
      });
      setStudent((prev) => ({
        ...prev,
        weeklyPlan: {
          ...nextPlan,
          tasks: nextPlan.tasks.map((t) => ({ ...t, done: false })),
          generatedAt: new Date().toISOString().slice(0, 10),
        },
      }));
    } catch (error) {
      setErrorBanner(
        error instanceof Error ? error.message : "Unable to regenerate weekly plan.",
      );
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const handleSelectTrack = (targetTrackId: string) => {
    setStudent((prev) => ({
      ...prev,
      targetTrackId,
    }));
  };

  const handleToggleMilestone = (milestoneId: string) => {
    setStudent((prev) => {
      const exists = prev.completedMilestoneIds.includes(milestoneId);
      return {
        ...prev,
        completedMilestoneIds: exists
          ? prev.completedMilestoneIds.filter((id) => id !== milestoneId)
          : [...prev.completedMilestoneIds, milestoneId],
      };
    });
  };

  const handleToggleSkill = (skillId: string) => {
    setStudent((prev) => {
      const exists = prev.acquiredSkillIds.includes(skillId);
      return {
        ...prev,
        acquiredSkillIds: exists
          ? prev.acquiredSkillIds.filter((id) => id !== skillId)
          : [...prev.acquiredSkillIds, skillId],
      };
    });
  };

  const handleAddProject = (project: StudentProject) => {
    setStudent((prev) => ({
      ...prev,
      projects: [project, ...prev.projects],
    }));
  };

  const handleAdvanceProjectStep = (projectId: string) => {
    setStudent((prev) => ({
      ...prev,
      projects: prev.projects.map((project) => {
        if (project.id !== projectId) return project;
        const nextSteps = Math.min(project.totalSteps, project.completedSteps + 1);
        return {
          ...project,
          completedSteps: nextSteps,
          status: nextSteps >= project.totalSteps ? "shipped" : "building",
        };
      }),
    }));
  };

  const handleUpdateApplicationStatus = (
    opportunityId: string,
    status: ApplicationStatus | "none",
  ) => {
    setStudent((prev) => {
      const nextApps = { ...prev.applications };
      if (status === "none") {
        delete nextApps[opportunityId];
      } else {
        nextApps[opportunityId] = status;
      }
      return {
        ...prev,
        applications: nextApps,
      };
    });
  };

  const handleAddHighlight = (text: string) => {
    setStudent((prev) => ({
      ...prev,
      resumeHighlights: [...prev.resumeHighlights, text],
    }));
  };

  const handleRemoveHighlight = (index: number) => {
    setStudent((prev) => ({
      ...prev,
      resumeHighlights: prev.resumeHighlights.filter((_, idx) => idx !== index),
    }));
  };

  const handleInterviewCompleted = () => {
    setStudent((prev) => ({
      ...prev,
      mockInterviewsCompleted: prev.mockInterviewsCompleted + 1,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-700 focus:text-white focus:rounded-md focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Primary Workspace Navigation"
          className="hidden md:flex md:w-64 lg:w-68 shrink-0 flex-col bg-white border-r border-slate-200"
        >
          <div className="px-5 py-5 border-b border-slate-200">
            <a
              href="#main-content"
              onClick={(e) => {
                e.preventDefault();
                setActiveView("overview");
              }}
              className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap"
            >
              DishaOS
            </a>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 min-h-[40px] text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-blue-50 text-blue-800"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Demo Journeys & Student Settings */}
          <div className="p-4 border-t border-slate-200 space-y-4">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">
                Live Student Journeys
              </p>
              <div className="space-y-1.5">
                {DEMO_PERSONAS.map((persona) => {
                  const selected = student.id === persona.id;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => handleLoadPersona(persona.id)}
                      className={`w-full text-left px-3 py-2 rounded-md text-xs transition-colors border ${
                        selected
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <span className="block font-medium">{persona.name}</span>
                      <span className={selected ? "text-slate-300" : "text-slate-500"}>
                        {STAGE_METADATA[persona.stage].label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="student-name-input"
                className="block text-xs font-medium text-slate-600"
              >
                Student Name
              </label>
              <input
                id="student-name-input"
                type="text"
                maxLength={60}
                value={student.name}
                onChange={(e) =>
                  setStudent((prev) => ({
                    ...prev,
                    name: e.target.value || "Student",
                  }))
                }
                className="w-full min-h-[36px] px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md text-slate-900"
              />

              <label
                htmlFor="weekly-hours-input"
                className="block text-xs font-medium text-slate-600"
              >
                Study Hours / Week:{" "}
                <span className="font-mono tabular-nums">{student.weeklyHours}h</span>
              </label>
              <input
                id="weekly-hours-input"
                type="range"
                min={3}
                max={35}
                value={student.weeklyHours}
                onChange={(e) =>
                  setStudent((prev) => ({
                    ...prev,
                    weeklyHours: Number(e.target.value),
                  }))
                }
                className="w-full accent-blue-700"
              />
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* 3-Zone Top Bar */}
          <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 sm:gap-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileNavOpen((prev) => !prev)}
                aria-expanded={isMobileNavOpen}
                aria-label="Toggle navigation menu"
                className="md:hidden p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-md border border-slate-300 text-slate-700"
              >
                {isMobileNavOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>

              <p className="text-sm font-medium text-slate-700 truncate">
                <span className="text-slate-400">DishaOS / </span>
                <span className="text-slate-900">{activeNavMeta.label}</span>
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <label htmlFor="stage-select" className="sr-only">
                Select educational stage
              </label>
              <select
                id="stage-select"
                value={student.stage}
                onChange={(e) => handleStageChange(e.target.value as StudentStage)}
                className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-800"
              >
                {(Object.keys(STAGE_METADATA) as StudentStage[]).map((stageKey) => (
                  <option key={stageKey} value={stageKey}>
                    {STAGE_METADATA[stageKey].label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setIsAgentOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>Career Agent</span>
              </button>
            </div>
          </header>

          {/* Mobile Nav Drawer */}
          {isMobileNavOpen && (
            <nav
              aria-label="Mobile Navigation"
              className="md:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => {
                      setActiveView(item.id);
                      setIsMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] text-sm font-medium rounded-md ${
                      isActive
                        ? "bg-blue-50 text-blue-800"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-2">
                {DEMO_PERSONAS.map((persona) => (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => {
                      handleLoadPersona(persona.id);
                      setIsMobileNavOpen(false);
                    }}
                    className="px-3 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-md text-slate-800"
                  >
                    Demo: {persona.name}
                  </button>
                ))}
              </div>
            </nav>
          )}

          {/* Error Alert Banner */}
          {errorBanner && (
            <div
              role="alert"
              className="mx-4 sm:mx-8 mt-4 bg-red-50 border border-red-200 text-red-900 rounded-md px-4 py-3 flex items-center justify-between gap-4 text-sm"
            >
              <span>{errorBanner}</span>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                aria-label="Dismiss error message"
                className="text-xs font-medium underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Main Content Viewport */}
          <main id="main-content" className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
            {activeView === "overview" && (
              <OverviewPanel
                student={student}
                isGeneratingPlan={isGeneratingPlan}
                onNavigate={setActiveView}
                onToggleWeeklyTask={handleToggleWeeklyTask}
                onRegenerateWeeklyPlan={handleRegenerateWeeklyPlan}
                onOpenAgent={() => setIsAgentOpen(true)}
              />
            )}

            {activeView === "discover" && (
              <DiscoverPanel
                student={student}
                onSelectTrack={handleSelectTrack}
                onError={setErrorBanner}
              />
            )}

            {activeView === "roadmap" && (
              <RoadmapPanel
                student={student}
                onToggleMilestone={handleToggleMilestone}
              />
            )}

            {activeView === "skills" && (
              <SkillsProjectsPanel
                student={student}
                onToggleSkill={handleToggleSkill}
                onAddProject={handleAddProject}
                onAdvanceProjectStep={handleAdvanceProjectStep}
                onError={setErrorBanner}
              />
            )}

            {activeView === "opportunities" && (
              <OpportunitiesPanel
                student={student}
                onUpdateApplicationStatus={handleUpdateApplicationStatus}
              />
            )}

            {activeView === "identity" && (
              <IdentityInterviewPanel
                student={student}
                onAddHighlight={handleAddHighlight}
                onRemoveHighlight={handleRemoveHighlight}
                onInterviewCompleted={handleInterviewCompleted}
                onError={setErrorBanner}
              />
            )}
          </main>

          <footer className="px-4 sm:px-8 py-4 border-t border-slate-200 bg-white text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>DishaOS · Personal AI Career Operating System</span>
            <span>Open-access student workspace · No login required</span>
          </footer>
        </div>
      </div>

      <CareerAgentDrawer
        isOpen={isAgentOpen}
        student={student}
        onClose={() => setIsAgentOpen(false)}
        onNavigate={setActiveView}
        onError={setErrorBanner}
      />
    </div>
  );
}
