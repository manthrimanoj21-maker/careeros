import { CheckCircle2, Circle, FolderGit2, Plus } from "lucide-react";
import { useState } from "react";
import { requestProjectBlueprint } from "../lib/apiClient";
import {
  buildStudentAiContext,
  computeSkillGaps,
  getTrackById,
  sanitizeExternalUrl,
} from "../lib/careerEngine";
import type { StudentProfileState, StudentProject } from "../types/career";

interface SkillsProjectsPanelProps {
  student: StudentProfileState;
  onToggleSkill: (skillId: string) => void;
  onAddProject: (project: StudentProject) => void;
  onAdvanceProjectStep: (projectId: string) => void;
  onError: (message: string) => void;
}

export function SkillsProjectsPanel({
  student,
  onToggleSkill,
  onAddProject,
  onAdvanceProjectStep,
  onError,
}: SkillsProjectsPanelProps) {
  const track = getTrackById(student.targetTrackId);
  const skillSummary = computeSkillGaps(track, student.acquiredSkillIds);
  const acquiredSet = new Set(student.acquiredSkillIds);

  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<"starter" | "intermediate" | "hackathon">(
    student.stage === "class10" || student.stage === "intermediate" ? "starter" : "hackathon",
  );
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setIsGenerating(true);
    try {
      const blueprint = await requestProjectBlueprint({
        student: buildStudentAiContext(student),
        topicOrInterest: topic.trim(),
        difficulty,
      });
      const newProject: StudentProject = {
        id: `proj-${Date.now()}`,
        title: blueprint.title,
        problemStatement: blueprint.problemStatement,
        techStack: blueprint.techStack,
        status: "planned",
        completedSteps: 0,
        totalSteps: blueprint.milestones.length,
        milestones: blueprint.milestones,
        readmeSections: blueprint.readmeSections,
      };
      onAddProject(newProject);
      setTopic("");
    } catch (error) {
      onError(error instanceof Error ? error.message : "Failed to generate project blueprint.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Blocks 3 & 4 · Learn, Upskill & Build Portfolio
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">
              Skill Gaps & Proof-of-Work Projects
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Close priority skill gaps for {track.title} with daily practice tasks, then convert those skills into documented GitHub projects.
            </p>
          </div>
          <div className="text-left md:text-right shrink-0">
            <p className="text-xs text-slate-500">Track Skill Readiness</p>
            <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {skillSummary.readinessPercent}%
            </p>
            <p className="text-xs text-slate-600 font-mono tabular-nums">
              {skillSummary.metSkills.length}/{track.skills.length} skills verified
            </p>
          </div>
        </div>
      </section>

      {/* Block 3: Skill Gap Matrix */}
      <section aria-labelledby="skills-matrix-heading" className="space-y-3">
        <h2 id="skills-matrix-heading" className="text-lg font-semibold text-slate-900">
          Skill-Gap Tracker & Daily Practice
        </h2>

        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th scope="col" className="py-3 px-4">Skill & Category</th>
                <th scope="col" className="py-3 px-4">Curated Resource</th>
                <th scope="col" className="py-3 px-4">Daily Practice Assignment</th>
                <th scope="col" className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {track.skills.map((skill) => {
                const acquired = acquiredSet.has(skill.id);
                return (
                  <tr key={skill.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-medium text-slate-900">{skill.name}</p>
                      <p className="text-xs text-slate-500">{skill.category}</p>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <p className="text-slate-800">{skill.resourceTitle}</p>
                      <p className="text-xs text-slate-500">{skill.resourcePlatform}</p>
                    </td>
                    <td className="py-3.5 px-4 align-top text-slate-600">
                      {skill.dailyPracticeTask}
                    </td>
                    <td className="py-3.5 px-4 align-top text-right">
                      <button
                        type="button"
                        onClick={() => onToggleSkill(skill.id)}
                        aria-pressed={acquired}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md border whitespace-nowrap transition-colors ${
                          acquired
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        {acquired ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Verified</span>
                          </>
                        ) : (
                          <>
                            <Circle className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            <span>In Gap</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Block 4: AI Project Planner & Portfolio */}
      <section aria-labelledby="projects-heading" className="space-y-4">
        <div>
          <h2 id="projects-heading" className="text-lg font-semibold text-slate-900">
            Portfolio Project Builder
          </h2>
          <p className="text-sm text-slate-600">
            Generate a stage-appropriate project blueprint that practices your current skill gaps and gives you a ready GitHub README structure.
          </p>
        </div>

        <form
          onSubmit={handleGenerateProject}
          className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-6">
            <label
              htmlFor="project-topic-input"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Problem or Interest Area
            </label>
            <input
              id="project-topic-input"
              type="text"
              required
              minLength={2}
              maxLength={200}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Bus tracker for college students, or study planner for Class 10"
              className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="project-difficulty-select"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Scope Tier
            </label>
            <select
              id="project-difficulty-select"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as "starter" | "intermediate" | "hackathon")
              }
              className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900"
            >
              <option value="starter">Starter (Weekend Build)</option>
              <option value="intermediate">Intermediate (1–2 Weeks)</option>
              <option value="hackathon">Hackathon MVP (24–48 hrs)</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{isGenerating ? "Planning..." : "Generate Blueprint"}</span>
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {student.projects.map((project) => {
            const safeRepo = sanitizeExternalUrl(project.githubUrl);
            return (
              <article
                key={project.id}
                className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      Status: {project.status} · {project.completedSteps}/{project.totalSteps} build steps
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">
                      {project.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAdvanceProjectStep(project.id)}
                    className="px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap shrink-0"
                  >
                    {project.completedSteps >= project.totalSteps
                      ? "Shipped"
                      : "Complete Next Step"}
                  </button>
                </div>

                <p className="text-sm text-slate-600">{project.problemStatement}</p>

                <p className="text-xs text-slate-700">
                  <span className="font-medium">Stack:</span> {project.techStack.join(" · ")}
                </p>

                <div className="border-t border-slate-200 pt-3">
                  <p className="text-xs font-medium text-slate-700 mb-2">Build Milestones</p>
                  <ol className="space-y-1.5 text-xs text-slate-600">
                    {project.milestones.map((m, idx) => (
                      <li key={m.step} className="flex items-start justify-between gap-2">
                        <span
                          className={
                            idx < project.completedSteps ? "line-through text-slate-400" : ""
                          }
                        >
                          {idx + 1}. {m.step} — {m.deliverable}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 shrink-0">
                          {m.hours}h
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="border-t border-slate-200 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>README Sections: {project.readmeSections.join(" · ")}</span>
                  {safeRepo && (
                    <a
                      href={safeRepo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-700 hover:underline font-medium"
                    >
                      <FolderGit2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Repository</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
