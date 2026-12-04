import { Compass, Check } from "lucide-react";
import { useState } from "react";
import { CAREER_TRACKS, STAGE_METADATA } from "../data/careerData";
import { requestCareerDiscovery } from "../lib/apiClient";
import type {
  CareerDiscoveryResponse,
  StudentProfileState,
} from "../types/career";

interface DiscoverPanelProps {
  student: StudentProfileState;
  onSelectTrack: (trackId: string) => void;
  onError: (message: string) => void;
}

const STRENGTH_OPTIONS = [
  "Logic & Puzzles",
  "Coding & Software",
  "Mathematics",
  "Biology & Healthcare",
  "Economics & Finance",
  "Visual Design",
  "Hardware & Robotics",
  "Writing & Communication",
];

export function DiscoverPanel({
  student,
  onSelectTrack,
  onError,
}: DiscoverPanelProps) {
  const [strengths, setStrengths] = useState<string[]>([
    "Logic & Puzzles",
    "Coding & Software",
  ]);
  const [workStyle, setWorkStyle] = useState("Building tangible projects and testing ideas");
  const [mathComfort, setMathComfort] = useState<"low" | "medium" | "high">("high");
  const [curiosityPrompt, setCuriosityPrompt] = useState(
    student.bioGoal ||
      "I enjoy understanding how technology solves everyday problems and want to know which stream and degree fit me.",
  );
  const [isLoading, setIsLoading] = useState(false);
  const [aiResult, setAiResult] = useState<CareerDiscoveryResponse | null>(null);

  const toggleStrength = (item: string) => {
    setStrengths((prev) => {
      if (prev.includes(item)) {
        return prev.length > 1 ? prev.filter((s) => s !== item) : prev;
      }
      return prev.length < 6 ? [...prev, item] : prev;
    });
  };

  const handleAssessmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const result = await requestCareerDiscovery({
        stage: student.stage,
        strengths,
        workStyle,
        curiosityPrompt,
        mathComfort,
      });
      setAiResult(result);
    } catch (error) {
      onError(error instanceof Error ? error.message : "Failed to run career assessment.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <p className="text-xs font-medium text-slate-500">
          Block 1 · Discover Your Career · {STAGE_METADATA[student.stage].label}
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Where Should I Start?
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-3xl">
          {STAGE_METADATA[student.stage].guidanceSummary}
        </p>
      </section>

      {/* AI Aptitude & Stream Compass */}
      <section
        aria-labelledby="compass-heading"
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-6"
      >
        <div className="flex items-start gap-3">
          <Compass className="w-5 h-5 text-blue-700 mt-1 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="compass-heading" className="text-lg font-semibold text-slate-900">
              AI Interest & Aptitude Compass
            </h2>
            <p className="text-sm text-slate-600">
              Share your natural strengths and curiosity to receive stream, degree, and starter project recommendations tailored to your stage.
            </p>
          </div>
        </div>

        <form onSubmit={handleAssessmentSubmit} className="space-y-5">
          <div>
            <span className="block text-sm font-medium text-slate-800 mb-2">
              Select 1 to 6 areas that energize you
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Strength areas">
              {STRENGTH_OPTIONS.map((item) => {
                const selected = strengths.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleStrength(item)}
                    className={`px-3 py-2 min-h-[40px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      selected
                        ? "bg-blue-700 text-white border-blue-700"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="work-style-select"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Preferred Way of Learning & Working
              </label>
              <select
                id="work-style-select"
                value={workStyle}
                onChange={(e) => setWorkStyle(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900"
              >
                <option value="Building tangible projects and testing ideas">
                  Building tangible projects and testing ideas
                </option>
                <option value="Analyzing data, patterns, and financial or research questions">
                  Analyzing data, patterns, and research questions
                </option>
                <option value="Collaborating with teams and explaining complex topics simply">
                  Collaborating with teams and explaining ideas
                </option>
                <option value="Hands-on lab experiments and real-world biological systems">
                  Hands-on science and biological systems
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="math-comfort-select"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Comfort with Mathematics & Quantitative Reasoning
              </label>
              <select
                id="math-comfort-select"
                value={mathComfort}
                onChange={(e) => setMathComfort(e.target.value as "low" | "medium" | "high")}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900"
              >
                <option value="high">High — Enjoy algebra, calculus, and quantitative puzzles</option>
                <option value="medium">Medium — Comfortable with practical math & logic</option>
                <option value="low">Exploratory — Prefer biology, design, or communication first</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="curiosity-textarea"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              What confuses or excites you most right now?
            </label>
            <textarea
              id="curiosity-textarea"
              rows={3}
              required
              minLength={3}
              maxLength={600}
              value={curiosityPrompt}
              onChange={(e) => setCuriosityPrompt(e.target.value)}
              className="w-full p-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400"
              placeholder="Example: I just finished Class 10 and like computers and electronics, but I am unsure between MPC and Polytechnic..."
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
          >
            {isLoading ? "Analyzing Your Profile..." : "Get Personalized Career Recommendations"}
          </button>
        </form>

        {aiResult && (
          <div
            aria-live="polite"
            className="mt-6 pt-6 border-t border-slate-200 space-y-5"
          >
            <div>
              <p className="text-xs font-medium text-emerald-700">
                Recommended Focus · {aiResult.recommendedStreamOrFocus}
              </p>
              <p className="mt-1 text-sm text-slate-700 leading-relaxed">{aiResult.summary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {aiResult.paths.map((path) => (
                <div
                  key={path.title}
                  className="border border-slate-200 rounded-md p-4 bg-slate-50 space-y-2"
                >
                  <p className="text-xs text-slate-500">{path.horizonTimeline}</p>
                  <h3 className="text-base font-semibold text-slate-900">{path.title}</h3>
                  <p className="text-xs font-medium text-blue-800">{path.streamOrDegree}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{path.fitReason}</p>
                  <p className="text-xs text-slate-700 pt-1">
                    <span className="font-medium">Skills:</span> {path.coreSkills.join(" · ")}
                  </p>
                  <p className="text-xs text-slate-700">
                    <span className="font-medium">Starter Build:</span> {path.starterProject}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-xs font-medium text-blue-900">Immediate Next Step</p>
              <p className="mt-1 text-sm text-blue-950">{aiResult.immediateNextStep}</p>
            </div>
          </div>
        )}
      </section>

      {/* Curated Streams & Career Tracks */}
      <section aria-labelledby="tracks-heading" className="space-y-4">
        <div>
          <h2 id="tracks-heading" className="text-lg font-semibold text-slate-900">
            Select Your Active Career Track
          </h2>
          <p className="text-sm text-slate-600">
            Choosing a track updates your Roadmap milestones, Skill-Gap checklist, and AI Agent guidance across the entire workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CAREER_TRACKS.map((track) => {
            const isSelected = student.targetTrackId === track.id;
            return (
              <article
                key={track.id}
                className={`bg-white rounded-lg p-5 border transition-colors ${
                  isSelected ? "border-blue-700 ring-1 ring-blue-700" : "border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      After Class 10: {track.streamAfter10th}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">
                      {track.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTrack(track.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                      isSelected
                        ? "bg-emerald-700 text-white"
                        : "bg-slate-900 text-white hover:bg-slate-800"
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{isSelected ? "Active Track" : "Set as Goal"}</span>
                  </button>
                </div>

                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{track.summary}</p>

                <div className="mt-4 pt-3 border-t border-slate-200 space-y-1.5 text-xs text-slate-600">
                  <p>
                    <span className="font-medium text-slate-800">Degrees:</span>{" "}
                    {track.degreeOptions.join(" · ")}
                  </p>
                  <p>
                    <span className="font-medium text-slate-800">Emerging Roles:</span>{" "}
                    {track.emergingRoles.join(" · ")}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
