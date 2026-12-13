import Link from "next/link";
import { Button } from "@/shared/ui/button";

export default function ProjectNotFound() {
  return (
    <div className="mx-auto mt-24 max-w-md space-y-3 text-center">
      <p className="text-lg font-semibold">پروژه پیدا نشد</p>
      <p className="text-sm text-muted-foreground">
        پروژه‌ای که دنبالش بودید وجود ندارد یا حذف شده است.
      </p>
      <Button asChild variant="outline">
        <Link href="/dashboard/projects">بازگشت به لیست پروژه‌ها</Link>
      </Button>
    </div>
  );
}