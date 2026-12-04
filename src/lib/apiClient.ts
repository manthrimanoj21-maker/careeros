import type {
  AgentChatRequestInput,
  DiscoveryRequestInput,
  MockInterviewRequestInput,
  ProjectBlueprintRequestInput,
  WeeklyPlanRequestInput,
} from "../../server/schemas";
import type {
  CareerDiscoveryResponse,
  MockInterviewEvaluation,
  StudentProject,
  WeeklyPlanData,
} from "../types/career";

export interface AgentChatResponsePayload {
  reply: string;
  planAdjustment: string;
  suggestedActions: Array<{
    label: string;
    targetView: "discover" | "roadmap" | "skills" | "opportunities" | "identity";
    reason: string;
  }>;
}

async function postJson<TResponse>(url: string, body: unknown): Promise<TResponse> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string } & TResponse;
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

export function requestCareerDiscovery(
  payload: DiscoveryRequestInput,
): Promise<CareerDiscoveryResponse> {
  return postJson<CareerDiscoveryResponse>("/api/ai/discover", payload);
}

export function requestWeeklyPlan(
  payload: WeeklyPlanRequestInput,
): Promise<Omit<WeeklyPlanData, "generatedAt">> {
  return postJson<Omit<WeeklyPlanData, "generatedAt">>("/api/ai/weekly-plan", payload);
}

export function requestProjectBlueprint(
  payload: ProjectBlueprintRequestInput,
): Promise<Omit<StudentProject, "id" | "status" | "completedSteps" | "totalSteps">> {
  return postJson<Omit<StudentProject, "id" | "status" | "completedSteps" | "totalSteps">>(
    "/api/ai/project-blueprint",
    payload,
  );
}

export function requestAgentGuidance(
  payload: AgentChatRequestInput,
): Promise<AgentChatResponsePayload> {
  return postJson<AgentChatResponsePayload>("/api/ai/agent", payload);
}

export function requestMockInterviewEvaluation(
  payload: MockInterviewRequestInput,
): Promise<MockInterviewEvaluation> {
  return postJson<MockInterviewEvaluation>("/api/ai/mock-interview", payload);
}
