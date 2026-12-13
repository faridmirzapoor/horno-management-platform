"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { contentsApi } from "../../api/contents.api";
import { contentKeys } from "../../queries/keys";

/**
 * تغییر ترتیب یک کانتنت (PATCH order تکی).
 * بعد از موفقیت، لیست کانتنت‌ها invalidate می‌شود تا ترتیب تازه از سرور بیاید.
 */
export function useReorderContents(projectId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      contentId,
      order,
    }: {
      contentId: number;
      order: number;
    }) => contentsApi.reorder(projectId, contentId, order),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: contentKeys.lists(projectId) });
    },
  });
}