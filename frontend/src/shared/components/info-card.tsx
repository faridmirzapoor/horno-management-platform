import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/cn";

interface Props {
  title?: string;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}

/**
 * کارت اطلاعات (برای جزئیات پروژه/مشتری/اعضا):
 *   <InfoCard title="اطلاعات تماس" icon={Phone}>
 *     <dl>...</dl>
 *   </InfoCard>
 */
export function InfoCard({ title, icon: Icon, children, className, action }: Props) {
  return (
    <Card className={cn(className)}>
      {(title || action) && (
        <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
            {title}
          </CardTitle>
          {action}
        </CardHeader>
      )}
      <CardContent className="p-4 pt-2">{children}</CardContent>
    </Card>
  );
}