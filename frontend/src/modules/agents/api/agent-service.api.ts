import { AgentInfo, RunRequest, RunResponse } from "../types/agent-api";

export const agentServiceApi = {
  listAgents: async (): Promise<AgentInfo[]> => {
    const res = await fetch("/api/agents/list");
    if (!res.ok) throw new Error("خطا در دریافت ایجنت‌ها");
    return res.json();
  },

  runAgent: async (name: string, input: RunRequest): Promise<RunResponse> => {
    const res = await fetch(`/api/agents/${name}/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "خطا در اجرای ایجنت");
    }
    return res.json();
  },
};