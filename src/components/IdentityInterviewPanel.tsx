import { Plus, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { STAGE_METADATA } from "../data/careerData";
import { requestMockInterviewEvaluation } from "../lib/apiClient";
import { getTrackById } from "../lib/careerEngine";
import type { MockInterviewEvaluation, StudentProfileState } from "../types/career";

interface IdentityInterviewPanelProps {
  student: StudentProfileState;
  onAddHighlight: (text: string) => void;
  onRemoveHighlight: (index: number) => void;
  onInterviewCompleted: () => void;
  onError: (message: string) => void;
}

export function IdentityInterviewPanel({
  student,
  onAddHighlight,
  onRemoveHighlight,
  onInterviewCompleted,
  onError,
}: IdentityInterviewPanelProps) {
  const track = getTrackById(student.targetTrackId);
  const stageQuestions = track.interviewQuestions[student.stage];
  const [selectedQuestion, setSelectedQuestion] = useState(
    stageQuestions[0] || "Tell me about a project or topic you enjoyed learning recently.",
  );
  const [studentAnswer, setStudentAnswer] = useState("");
  const [evaluation, setEvaluation] = useState<MockInterviewEvaluation | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const [newHighlight, setNewHighlight] = useState("");

  const handleHighlightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHighlight.trim()) return;
    onAddHighlight(newHighlight.trim());
    setNewHighlight("");
  };

  const handleInterviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (studentAnswer.trim().length < 5) return;
    setIsEvaluating(true);
    try {
      const result = await requestMockInterviewEvaluation({
        stage: student.stage,
        targetCareerTitle: track.title,
        question: selectedQuestion,
        studentAnswer: studentAnswer.trim(),
      });
      setEvaluation(result);
      onInterviewCompleted();
    } catch (error) {
      onError(error instanceof Error ? error.message : "Failed to evaluate interview response.");
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <p className="text-xs font-medium text-slate-500">
          Block 6 · Build Your Professional Identity · {STAGE_METADATA[student.stage].label}
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">
          Resume Highlights & AI Mock Interview
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-3xl">
          Translate your completed milestones and projects into clear proof-of-work bullets, and practice explaining your thinking with stage-calibrated interview feedback.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Resume Impact Highlights */}
        <section
          aria-labelledby="highlights-heading"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4"
        >
          <div>
            <h2 id="highlights-heading" className="text-lg font-semibold text-slate-900">
              Verified Resume & Portfolio Bullets
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Focus on concrete action + tool + measurable outcome.
            </p>
          </div>

          <ul className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {student.resumeHighlights.map((item, idx) => (
              <li key={`${item}-${idx}`} className="py-3 flex items-start justify-between gap-3">
                <p className="text-sm text-slate-800">{item}</p>
                <button
                  type="button"
                  onClick={() => onRemoveHighlight(idx)}
                  aria-label={`Remove highlight: ${item}`}
                  className="p-1.5 text-slate-400 hover:text-red-700 rounded transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <form onSubmit={handleHighlightSubmit} className="space-y-2">
            <label
              htmlFor="new-highlight-input"
              className="block text-xs font-medium text-slate-700"
            >
              Add Achievement or Project Bullet
            </label>
            <div className="flex gap-2">
              <input
                id="new-highlight-input"
                type="text"
                value={newHighlight}
                onChange={(e) => setNewHighlight(e.target.value)}
                placeholder="e.g., Built Python room tracker tested on 5 timetables"
                className="flex-1 min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </form>
        </section>

        {/* Mock Interview Coach */}
        <section
          aria-labelledby="mock-interview-heading"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-5"
        >
          <div>
            <h2 id="mock-interview-heading" className="text-lg font-semibold text-slate-900">
              Stage-Calibrated Mock Interview Practice
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Questions adapt to {STAGE_METADATA[student.stage].label} expectations in {track.title}.
            </p>
          </div>

          <form onSubmit={handleInterviewSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="interview-question-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Select Prompt
              </label>
              <select
                id="interview-question-select"
                value={selectedQuestion}
                onChange={(e) => setSelectedQuestion(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900"
              >
                {stageQuestions.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
                {evaluation?.nextQuestion && (
                  <option value={evaluation.nextQuestion}>
                    Follow-up: {evaluation.nextQuestion}
                  </option>
                )}
              </select>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
              <p className="text-xs font-medium text-slate-500">Current Question</p>
              <p className="mt-1 text-sm font-medium text-slate-900">{selectedQuestion}</p>
            </div>

            <div>
              <label
                htmlFor="interview-answer-textarea"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Your Spoken / Written Draft Answer
              </label>
              <textarea
                id="interview-answer-textarea"
                rows={4}
                required
                minLength={5}
                maxLength={2500}
                value={studentAnswer}
                onChange={(e) => setStudentAnswer(e.target.value)}
                placeholder="Write how you would explain your approach, reasoning, or project trade-offs..."
                className="w-full p-3 text-sm bg-white border border-slate-300 rounded-md text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={isEvaluating}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{isEvaluating ? "Evaluating Response..." : "Get Coach Feedback"}</span>
            </button>
          </form>

          {evaluation && (
            <div
              aria-live="polite"
              className="pt-5 border-t border-slate-200 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-md p-4">
                  <h3 className="text-xs font-semibold text-emerald-900">What Worked Well</h3>
                  <ul className="mt-2 list-disc pl-4 space-y-1 text-xs text-emerald-950">
                    {evaluation.strengths.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-amber-50/70 border border-amber-200 rounded-md p-4">
                  <h3 className="text-xs font-semibold text-amber-900">How to Sharpen</h3>
                  <ul className="mt-2 list-disc pl-4 space-y-1 text-xs text-amber-950">
                    {evaluation.improvements.map((imp) => (
                      <li key={imp}>{imp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
                <h3 className="text-xs font-semibold text-slate-800">Strong Reference Structure</h3>
                <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                  {evaluation.sampleStrongAnswer}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
