import { api } from "@/shared/api/client";
import { endpoints } from "./endpoints";
import type {
  AgentConsumeRequest,
  AgentConsumeResponse,
  AgentStatus,
} from "../types/agent";

export const agentsApi = {
  myStatus: (): Promise<AgentStatus> => {
    return api.get<AgentStatus>(endpoints.agents.me());
  },

  memberStatus: (membershipId: number): Promise<AgentStatus> => {
    return api.get<AgentStatus>(endpoints.agents.member(membershipId));
  },

  updateMemberBalance: (
    membershipId: number,
    balance: number,
  ): Promise<AgentStatus> => {
    return api.put<AgentStatus>(endpoints.agents.member(membershipId), {
      balance,
    });
  },

  consume: (input: AgentConsumeRequest): Promise<AgentConsumeResponse> => {
    return api.post<AgentConsumeResponse>(
      endpoints.agents.consume(),
      input,
    );
  },
};