"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import { cn } from "@/shared/lib/cn";
import { faNumber } from "@/shared/lib/format";
import { WidgetState } from "./widget-state";

export interface ChartDatum {
  key: string;
  label: string;
  value: number;
  color: string;
}

const STAT_TONES = {
  blue: {
    icon: "bg-blue-500/10 text-blue-600 dark:text-blue-300",
    value: "text-blue-600 dark:text-blue-300",
  },
  violet: {
    icon: "bg-violet-500/10 text-violet-600 dark:text-violet-300",
    value: "text-violet-600 dark:text-violet-300",
  },
  emerald: {
    icon: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    value: "text-emerald-600 dark:text-emerald-300",
  },
  amber: {
    icon: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
    value: "text-amber-600 dark:text-amber-300",
  },
} as const;

interface OverviewStatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: keyof typeof STAT_TONES;
}

export function OverviewStatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "blue",
}: OverviewStatCardProps) {
  const colors = STAT_TONES[tone];

  return (
    <Card className="border-border/70 bg-gradient-to-br from-card to-muted/20 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p
            className={cn(
              "truncate text-2xl font-bold tabular-nums leading-tight",
              colors.value,
            )}
          >
            {typeof value === "number" ? faNumber(value) : value}
          </p>
          {hint && (
            <p className="truncate text-[11px] text-muted-foreground">{hint}</p>
          )}
        </div>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            colors.icon,
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
    </Card>
  );
}

interface ChartCardProps {
  title: string;
  description?: string;
  icon: LucideIcon;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  isEmpty: boolean;
  emptyText: string;
  children: ReactNode;
}

export function ChartCard({
  title,
  description,
  icon: Icon,
  isLoading,
  error,
  onRetry,
  isEmpty,
  emptyText,
  children,
}: ChartCardProps) {
  return (
    <Card className="overflow-hidden border-border/70 bg-card/80 shadow-sm">
      <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <CardTitle className="text-sm">{title}</CardTitle>
            {description && (
              <CardDescription className="text-xs">{description}</CardDescription>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <WidgetState
          isLoading={isLoading}
          error={error}
          onRetry={onRetry}
          isEmpty={isEmpty}
          emptyText={emptyText}
        >
          {children}
        </WidgetState>
      </CardContent>
    </Card>
  );
}

interface DonutChartProps {
  data: ChartDatum[];
  centerLabel: string;
}

export function DonutChart({ data, centerLabel }: DonutChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  type DonutSegment = ChartDatum & { length: number; offset: number };
  const { segments } = data
    .filter((item) => item.value > 0)
    .reduce<{
      segments: DonutSegment[];
      offset: number;
    }>(
      (accumulator, item) => {
        const length = total > 0 ? (item.value / total) * circumference : 0;
        return {
          segments: [
            ...accumulator.segments,
            { ...item, length, offset: accumulator.offset },
          ],
          offset: accumulator.offset + length,
        };
      },
      { segments: [], offset: 0 },
    );

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative size-36 shrink-0">
        <svg
          viewBox="0 0 140 140"
          className="size-full -rotate-90"
          role="img"
          aria-label={`نمودار ${centerLabel}`}
        >
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="14"
            className="text-muted"
          />
          {segments.map((segment) => (
            <circle
              key={segment.key}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth="14"
              strokeDasharray={`${segment.length} ${circumference - segment.length}`}
              strokeDashoffset={-segment.offset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="text-2xl font-bold tabular-nums">{faNumber(total)}</div>
            <div className="text-[11px] text-muted-foreground">{centerLabel}</div>
          </div>
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-2">
        {data.map((item) => {
          const percent = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <li
              key={item.key}
              className="flex items-center gap-2 text-xs"
            >
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate text-muted-foreground">
                {item.label}
              </span>
              <span className="font-semibold tabular-nums">{faNumber(item.value)}</span>
              <span className="w-10 text-end text-[11px] text-muted-foreground">
                ٪{faNumber(percent)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface BarChartProps {
  data: ChartDatum[];
}

export function BarChart({ data }: BarChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="space-y-4" role="img" aria-label="نمودار میله‌ای">
      {data.map((item) => {
        const percent = total > 0 ? Math.round((item.value / total) * 100) : 0;
        const width = total > 0 ? (item.value / total) * 100 : 0;
        return (
          <div key={item.key} className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="truncate text-muted-foreground">{item.label}</span>
              </span>
              <span className="shrink-0 font-semibold tabular-nums">
                {faNumber(item.value)}
                <span className="ms-1 font-normal text-muted-foreground">
                  ({faNumber(percent)}٪)
                </span>
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${width}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
