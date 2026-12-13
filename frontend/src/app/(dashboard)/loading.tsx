import { Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-muted-foreground">
      <Loader2 className="size-5 animate-spin" aria-label="در حال بارگذاری" />
    </div>
  );
}