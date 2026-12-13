export interface AgentInfo {
  name: string;
  description: string;
  model: string;
  tools: string[];
}

export interface ToolInfo {
  name: string;
  description: string;
  risk: string;
}

export interface RunRequest {
  agent?: string;
  task: string;
  trace?: boolean;
}

export interface MessageOut {
  role: string;
  content: string | null;
  tool_calls?: Record<string, any>[];
}

export interface RunResponse {
  agent: string;
  content: string | null;
  steps: number;
  tool_calls: number;
  messages?: MessageOut[] | null;
}
