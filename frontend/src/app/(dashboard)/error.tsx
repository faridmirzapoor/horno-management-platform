"use client";

import { useEffect } from "react";
import { Button } from "@/shared/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[60vh] place-items-center px-4">
      <div className="grid max-w-sm gap-3 text-center">
        <h2>مشکلی پیش آمد</h2>
        <p className="text-muted-foreground">
          این بخش بارگذاری نشد. دوباره تلاش کنید.
        </p>
        <Button onClick={reset} className="mx-auto mt-2">
          تلاش دوباره
        </Button>
      </div>
    </div>
  );
}