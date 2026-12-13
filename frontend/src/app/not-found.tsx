import Link from "next/link";
import { Button } from "@/shared/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="grid max-w-sm gap-3 text-center">
        <p className="text-3xl font-bold text-primary">۴۰۴</p>
        <h1>صفحه پیدا نشد</h1>
        <p className="text-muted-foreground">
          آدرس را اشتباه وارد کرده‌اید یا این صفحه دیگر وجود ندارد.
        </p>
        <Button asChild className="mx-auto mt-2">
          <Link href="/dashboard">بازگشت به داشبورد</Link>
        </Button>
      </div>
    </main>
  );
}