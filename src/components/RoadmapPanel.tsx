import { CheckCircle2, Circle } from "lucide-react";
import { STAGE_METADATA } from "../data/careerData";
import { calculateRoadmapProgress, getTrackById } from "../lib/careerEngine";
import type { StudentProfileState } from "../types/career";

interface RoadmapPanelProps {
  student: StudentProfileState;
  onToggleMilestone: (milestoneId: string) => void;
}

export function RoadmapPanel({ student, onToggleMilestone }: RoadmapPanelProps) {
  const track = getTrackById(student.targetTrackId);
  const progress = calculateRoadmapProgress(track, student.completedMilestoneIds);
  const completedSet = new Set(student.completedMilestoneIds);

  return (
    <div className="space-y-8">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Block 2 · Build Your Career Roadmap · {track.title}
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">
              Step-by-Step Milestone Pathway
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Recommended stream after 10th: {track.streamAfter10th}. Track short-term and long-term milestones below.
            </p>
          </div>
          <div className="text-left md:text-right shrink-0">
            <p className="text-xs text-slate-500">Completion</p>
            <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {progress.percentage}%
            </p>
            <p className="text-xs text-slate-600 font-mono tabular-nums">
              {progress.completed} of {progress.total} steps
            </p>
          </div>
        </div>

        {/* Accessible Progress Bar */}
        <div className="mt-4">
          <div
            role="progressbar"
            aria-valuenow={progress.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Career roadmap completion percentage"
            className="w-full h-2 bg-slate-200 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-blue-700 transition-all duration-200"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
        </div>
      </section>

      {/* Milestones List */}
      <section aria-labelledby="milestones-list-heading" className="space-y-3">
        <h2 id="milestones-list-heading" className="text-lg font-semibold text-slate-900">
          Actionable Milestones
        </h2>

        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          {track.milestones.map((milestone, index) => {
            const isCompleted = completedSet.has(milestone.id);
            const isCurrentStageRelevant = milestone.stageRelevance.includes(student.stage);

            return (
              <div key={milestone.id} className="p-5 flex flex-col sm:flex-row sm:items-start gap-4">
                <button
                  type="button"
                  onClick={() => onToggleMilestone(milestone.id)}
                  aria-pressed={isCompleted}
                  aria-label={`Mark milestone ${milestone.title} as ${
                    isCompleted ? "incomplete" : "complete"
                  }`}
                  className="inline-flex items-center gap-2 px-3 py-2 min-h-[40px] text-xs font-medium rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 shrink-0 self-start"
                >
                  {isCompleted ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                      <span>Completed</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4 text-slate-400" aria-hidden="true" />
                      <span>Mark Done</span>
                    </>
                  )}
                </button>

                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">
                      0{index + 1}. {milestone.phase}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">~{milestone.estimatedWeeks} weeks</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {isCurrentStageRelevant
                        ? `Priority for ${STAGE_METADATA[student.stage].shortLabel}`
                        : `Stages: ${milestone.stageRelevance.map((s) => STAGE_METADATA[s].shortLabel).join(", ")}`}
                    </span>
                  </div>

                  <h3
                    className={`text-base font-semibold ${
                      isCompleted ? "text-slate-500 line-through" : "text-slate-900"
                    }`}
                  >
                    {milestone.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{milestone.description}</p>

                  {milestone.alternativePath && (
                    <p className="text-xs text-slate-600 pt-1">
                      <span className="font-medium text-slate-800">Alternative Pathway:</span>{" "}
                      {milestone.alternativePath}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Alternative Pathways */}
      <section
        aria-labelledby="alt-pathways-heading"
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-3"
      >
        <h2 id="alt-pathways-heading" className="text-lg font-semibold text-slate-900">
          Alternative Routes & Degrees
        </h2>
        <p className="text-sm text-slate-600">
          There is never only one single exam or college route into {track.title}.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
          {track.alternativePathways.map((route) => (
            <li key={route}>{route}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
