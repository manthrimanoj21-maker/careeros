import { ArrowRight, Send, X } from "lucide-react";
import { useState } from "react";
import { STAGE_METADATA } from "../data/careerData";
import { requestAgentGuidance } from "../lib/apiClient";
import {
  buildStudentAiContext,
  calculateRoadmapProgress,
  computeSkillGaps,
  getTrackById,
} from "../lib/careerEngine";
import type {
  AgentMessage,
  StudentProfileState,
  WorkspaceView,
} from "../types/career";

interface CareerAgentDrawerProps {
  isOpen: boolean;
  student: StudentProfileState;
  onClose: () => void;
  onNavigate: (view: WorkspaceView) => void;
  onError: (message: string) => void;
}

export function CareerAgentDrawer({
  isOpen,
  student,
  onClose,
  onNavigate,
  onError,
}: CareerAgentDrawerProps) {
  const track = getTrackById(student.targetTrackId);
  const roadmap = calculateRoadmapProgress(track, student.completedMilestoneIds);
  const skills = computeSkillGaps(track, student.acquiredSkillIds);

  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hi ${student.name}. I am synced with your ${STAGE_METADATA[student.stage].label} profile (${track.title}). Ask me how to adjust your ${student.weeklyHours}h/week plan, pick between subjects/skills, or prepare for upcoming deadlines.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  if (!isOpen) {
    return null;
  }

  const quickPrompts =
    student.stage === "class10" || student.stage === "intermediate"
      ? [
          "Should I choose MPC or Polytechnic after Class 10?",
          "I only have 5 hours this weekend—what should I learn first?",
        ]
      : [
          "Which skill gap should I close before applying to internships?",
          "How do I turn my current project into a hackathon submission?",
        ];

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const userMsg: AgentMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setIsSending(true);

    try {
      const response = await requestAgentGuidance({
        student: buildStudentAiContext(student),
        message: trimmed,
        history: nextHistory.slice(-8).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      const assistantMsg: AgentMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: response.reply,
        planAdjustment: response.planAdjustment,
        suggestedActions: response.suggestedActions,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      onError(error instanceof Error ? error.message : "Career Agent request failed.");
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="agent-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40"
    >
      <div className="w-full max-w-lg bg-white h-full flex flex-col border-l border-slate-200 shadow-xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="agent-drawer-title" className="text-base font-semibold text-slate-900">
              Personal AI Career Agent
            </h2>
            <p className="text-xs text-slate-500">
              Block 8 · Connected to your roadmap, skills, and deadlines
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Career Agent panel"
            className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Synced Context Summary */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs text-slate-600 space-y-1">
          <p>
            <span className="font-medium text-slate-800">Active Context:</span>{" "}
            {STAGE_METADATA[student.stage].shortLabel} · {track.title}
          </p>
          <p className="font-mono tabular-nums">
            Roadmap {roadmap.completed}/{roadmap.total} · Priority Gap:{" "}
            {skills.prioritySkill?.name || "None"}
          </p>
        </div>

        {/* Conversation */}
        <div
          aria-live="polite"
          className="flex-1 overflow-y-auto p-5 space-y-4"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-lg p-4 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-blue-700 text-white ml-8"
                  : "bg-slate-100 text-slate-900 mr-4"
              }`}
            >
              <p>{msg.content}</p>

              {msg.planAdjustment && (
                <p className="mt-2 pt-2 border-t border-slate-200 text-xs text-slate-700">
                  <span className="font-semibold">Plan Adjustment:</span> {msg.planAdjustment}
                </p>
              )}

              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {msg.suggestedActions.map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => {
                        onNavigate(action.targetView);
                        onClose();
                      }}
                      title={action.reason}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 hover:bg-slate-50 text-slate-900 rounded-md"
                    >
                      <span>{action.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isSending && (
            <p className="text-xs text-slate-500 italic">Thinking through your career context...</p>
          )}
        </div>

        {/* Quick Prompts + Input */}
        <div className="p-4 border-t border-slate-200 space-y-3 bg-white">
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendMessage(prompt)}
                className="text-left px-3 py-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <label htmlFor="agent-message-input" className="sr-only">
              Ask your Personal AI Career Agent
            </label>
            <input
              id="agent-message-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about streams, skills, projects, or deadlines..."
              className="flex-1 min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label="Send message to Career Agent"
              className="px-4 py-2 min-h-[40px] bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white rounded-md inline-flex items-center justify-center"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
