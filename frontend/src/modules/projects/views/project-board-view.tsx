"use client";

import { KanbanBoard } from "../components/board/kanban-board";

interface Props {
  projectId: number;
}

export function ProjectBoardView({ projectId }: Props) {
  return <KanbanBoard projectId={projectId} />;
}