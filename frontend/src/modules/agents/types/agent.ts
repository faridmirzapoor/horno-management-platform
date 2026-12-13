export interface AgentStatus {
  membership_id: number;
  has_permission: boolean;
  balance: number;
  can_use: boolean;
}

export interface AgentInfo {
  name: string;
  description: string;
  model: string;
  tools: string[];
}

export interface RunResult {
  status: 'ok' | 'partial' | 'failed';
  content: string | null;
  data: Record<string, unknown> | null;
  error: { code: string; message: string } | null;
}


export interface AgentConsumeRequest {
  request_id: string; // UUID
}

export interface AgentConsumeResponse {
  request_id: string;
  balance_after: number;
  replayed: boolean;
}

export interface AgentCreditUpdateRequest {
  balance: number;
}