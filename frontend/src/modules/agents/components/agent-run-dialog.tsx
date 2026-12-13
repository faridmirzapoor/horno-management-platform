"use client";

import { useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import {
  AlertTriangle,
  Download,
  Loader2,
  Pencil,
  Play,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Label } from "@/shared/ui/label";
import { Skeleton } from "@/shared/ui/skeleton";
import { Textarea } from "@/shared/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { cn } from "@/shared/lib/cn";
import { useConsumeAgentCredit } from "../hooks/use-agent";
import { agentServiceApi } from "../api/agent-service.api";
import type { RunResponse } from "../types/agent-api";
import { AgentOutputView } from "./agent-output-view";

interface Props {
  agentName: string | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  trace?: boolean;
}

const ROLE_LABEL: Record<string, string> = {
  user: "کاربر",
  assistant: "ایجنت",
  tool: "ابزار",
  system: "سیستم",
};

const ROLE_STYLE: Record<string, string> = {
  user: "bg-sky-50 text-sky-700 ring-sky-200",
  assistant: "bg-primary/10 text-primary ring-primary/20",
  tool: "bg-amber-50 text-amber-700 ring-amber-200",
  system: "bg-muted text-muted-foreground ring-border",
};

/** اگر خروجی JSON بود شیء برمی‌گرداند، وگرنه متن ساده را در قالب {text} می‌گذارد */
function toOutputObject(content: string | null | undefined): unknown {
  const raw = (content ?? "").trim();
  if (!raw) return null;
  const unfenced = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  if (unfenced.startsWith("{") || unfenced.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(unfenced);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed;
      }
    } catch {
      /* متن عادی است */
    }
  }
  return { text: raw };
}

export function AgentRunDialog({ agentName, open, onOpenChange }: Props) {
  const consumeMut = useConsumeAgentCredit();

  const [task, setTask] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [response, setResponse] = useState<RunResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const pdfContainerRef = useRef<HTMLDivElement>(null);

  const output = useMemo(() => toOutputObject(response?.content), [response]);
  const showForm = !response && !isRunning;

  const requestRun = () => {
    if (!task.trim()) {
      setErrorMsg("تسک یا بریف را بنویسید.");
      return;
    }
    if (!agentName) {
      setErrorMsg("نام ایجنت معتبر نیست.");
      return;
    }
    setErrorMsg(null);
    setConfirming(true);
  };

  const handleRun = async () => {
    if (!agentName) return;
    setConfirming(false);
    setIsRunning(true);
    setResponse(null);
    setErrorMsg(null);

    try {
      await consumeMut.mutateAsync({ request_id: crypto.randomUUID() });
      const res = await agentServiceApi.runAgent(agentName, {
        agent: agentName,
        task,
        trace: true,
      });
      setResponse(res);
    } catch (e: unknown) {
      setErrorMsg(
        e instanceof Error && e.message ? e.message : "خطا در ارتباط با سرور",
      );
    } finally {
      setIsRunning(false);
    }
  };

  const reset = (keepTask: boolean) => {
    setResponse(null);
    setErrorMsg(null);
    setConfirming(false);
    if (!keepTask) setTask("");
  };

  const exportPDF = async () => {
    if (!response || !pdfContainerRef.current) return;
    setIsExporting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const canvas = await html2canvas(pdfContainerRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgHeightInPdf = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = imgHeightInPdf;
      let position = 0;
      pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, imgHeightInPdf);
      heightLeft -= pdfHeight;
      while (heightLeft > 0) {
        position = heightLeft - imgHeightInPdf;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, position, pdfWidth, imgHeightInPdf);
        heightLeft -= pdfHeight;
      }
      pdf.save(`${agentName}-result-${Date.now()}.pdf`);
    } catch (error) {
      console.error("PDF Export Error:", error);
      setErrorMsg("ساخت فایل PDF ناموفق بود. دوباره تلاش کنید.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-[calc(100vw-1rem)] max-w-3xl overflow-hidden p-0 sm:w-full">
        <div className="flex h-full max-h-[90vh] min-w-0 flex-col">
          <div className="border-b px-4 py-4 sm:px-6">
            <DialogHeader>
              <DialogTitle className="capitalize">
                اجرای ایجنت {agentName}
              </DialogTitle>
            </DialogHeader>
          </div>

          <div className="custom-scrollbar min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
            <div className="space-y-5 p-4 sm:p-6">
              {" "}
              {/* ورودی */}
              {showForm ? (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="agent-task">تسک یا بریف</Label>
                    <Textarea
                      id="agent-task"
                      className="min-h-28 text-sm leading-7"
                      value={task}
                      onChange={(e) => {
                        setTask(e.target.value);
                        setConfirming(false);
                      }}
                      onKeyDown={(e) => {
                        if ((e.ctrlKey || e.metaKey) && e.key === "Enter")
                          requestRun();
                      }}
                      placeholder="مثلاً: یک کپشن جذاب برای پست اینستاگرام درباره‌ی جوانان بنویس"
                    />
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {confirming ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
                      <span className="flex-1 text-sm">
                        با اجرا، ۱ اعتبار کسر می‌شود. ادامه می‌دهید؟
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirming(false)}
                      >
                        انصراف
                      </Button>
                      <Button size="sm" className="gap-2" onClick={handleRun}>
                        <Play className="h-4 w-4" />
                        تأیید و اجرا
                      </Button>
                    </div>
                  ) : (
                    <Button onClick={requestRun} className="w-full gap-2">
                      <Play className="h-4 w-4" />
                      اجرای ایجنت (۱ اعتبار)
                    </Button>
                  )}
                </div>
              ) : (
                <div className="flex items-start justify-between gap-3 rounded-xl border bg-muted/20 px-4 py-3">
                  <div className="min-w-0">
                    <div className="text-xs text-muted-foreground">تسک</div>
                    <p className="line-clamp-2 text-sm leading-6">{task}</p>
                  </div>
                  {!isRunning && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="shrink-0 gap-1.5"
                      onClick={() => reset(true)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      ویرایش
                    </Button>
                  )}
                </div>
              )}
              {/* در حال اجرا */}
              {isRunning && (
                <div className="space-y-3" aria-live="polite">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    ایجنت در حال کار است؛ ممکن است چند ثانیه طول بکشد.
                  </div>
                  <Skeleton className="h-24 w-full rounded-xl" />
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-14 rounded-full" />
                  </div>
                </div>
              )}
              {/* خطا بعد از اجرا */}
              {!showForm && !isRunning && !response && errorMsg && (
                <div
                  role="alert"
                  className="space-y-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4"
                >
                  <div className="flex items-start gap-2 text-sm text-destructive">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => reset(true)}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    بازگشت و تلاش دوباره
                  </Button>
                </div>
              )}
              {/* خروجی */}
              {response && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      <span className="rounded-full bg-muted px-2.5 py-1 tabular-nums">
                        {Number(response.steps).toLocaleString("fa-IR")} مرحله
                      </span>
                      <span className="rounded-full bg-muted px-2.5 py-1 tabular-nums">
                        {Number(response.tool_calls).toLocaleString("fa-IR")}{" "}
                        فراخوانی ابزار
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={() => reset(false)}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        اجرای جدید
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={exportPDF}
                        disabled={isExporting}
                        className="gap-2"
                      >
                        {isExporting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                        {isExporting ? "در حال ساخت..." : "دریافت PDF"}
                      </Button>
                    </div>
                  </div>

                  {errorMsg && (
                    <p role="alert" className="text-xs text-destructive">
                      {errorMsg}
                    </p>
                  )}

                  {output ? (
                    <AgentOutputView result={output} />
                  ) : (
                    <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                      ایجنت خروجی متنی برنگرداند.
                    </div>
                  )}

                  {/* Trace */}
                  {response.messages && response.messages.length > 0 && (
                    <details className="group rounded-xl border bg-muted/10">
                      <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium">
                        مسیر اجرا (
                        {response.messages.length.toLocaleString("fa-IR")} پیام)
                      </summary>
                      <ol className="space-y-2 border-t px-4 py-3">
                        {response.messages.map((msg, idx) => (
                          <li key={idx} className="flex gap-2.5">
                            <span
                              className={cn(
                                "mt-0.5 h-fit shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1",
                                ROLE_STYLE[msg.role] ?? ROLE_STYLE.system,
                              )}
                            >
                              {ROLE_LABEL[msg.role] ?? msg.role}
                            </span>
                            <p className="max-h-40 min-w-0 flex-1 overflow-auto whitespace-pre-wrap text-xs leading-6 text-muted-foreground">
                              {msg.content || "—"}
                            </p>
                          </li>
                        ))}
                      </ol>
                    </details>
                  )}
                </div>
              )}
              {/* کانتینر مخفی PDF */}
              {response && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: 0,
                    height: 0,
                    overflow: "hidden",
                    pointerEvents: "none",
                    zIndex: -1,
                  }}
                  aria-hidden="true"
                >
                  <div
                    ref={pdfContainerRef}
                    dir="rtl"
                    style={{
                      width: "800px",
                      backgroundColor: "#ffffff",
                      padding: "40px",
                      fontFamily: "inherit",
                      color: "#0f172a",
                    }}
                  >
                    <div
                      style={{
                        textAlign: "center",
                        marginBottom: "30px",
                        borderBottom: "2px solid #e2e8f0",
                        paddingBottom: "20px",
                      }}
                    >
                      <h1
                        style={{
                          fontSize: "24px",
                          fontWeight: "bold",
                          margin: "0 0 10px 0",
                          color: "#2563eb",
                        }}
                      >
                        گزارش اجرای ایجنت {agentName}
                      </h1>
                      <p
                        style={{
                          fontSize: "14px",
                          color: "#64748b",
                          margin: 0,
                        }}
                      >
                        تاریخ: {new Date().toLocaleString("fa-IR")}
                      </p>
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                      <h2 style={{ fontSize: "16px", fontWeight: "bold" }}>
                        تسک ورودی:
                      </h2>
                      <p style={{ fontSize: "14px", whiteSpace: "pre-wrap" }}>
                        {task}
                      </p>
                    </div>

                    <div>
                      <h2 style={{ fontSize: "16px", fontWeight: "bold" }}>
                        خروجی:
                      </h2>
                      <p
                        style={{
                          fontSize: "14px",
                          lineHeight: "1.8",
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {response.content || "—"}
                      </p>
                    </div>

                    <div
                      style={{
                        marginTop: "20px",
                        paddingTop: "10px",
                        borderTop: "1px solid #e2e8f0",
                        fontSize: "12px",
                        color: "#64748b",
                      }}
                    >
                      مراحل: {response.steps} | فراخوانی ابزار:{" "}
                      {response.tool_calls}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
