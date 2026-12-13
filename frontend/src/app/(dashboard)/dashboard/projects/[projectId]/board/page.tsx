// src/app/(dashboard)/dashboard/projects/[projectId]/board/page.tsx
import { BoardClient } from "./board-client";

export const instant = false;

export default function ProjectBoardPage() {
  return <BoardClient />;
}