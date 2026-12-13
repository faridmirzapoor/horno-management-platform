"use client";

import { useEffect } from "react";
import { Button } from "@/shared/ui/button";

export default function Error({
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
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="grid max-w-sm gap-3 text-center">
        <h1>مشکلی پیش آمد</h1>
        <p className="text-muted-foreground">
          صفحه بارگذاری نشد. دوباره تلاش کنید؛ اگر ادامه داشت با پشتیبانی تماس
          بگیرید.
        </p>
        <Button onClick={reset} className="mx-auto mt-2">
          تلاش دوباره
        </Button>
      </div>
    </main>
  );
}
