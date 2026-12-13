"use client";

import { useRef, useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Upload, X } from "lucide-react";

interface Props {
  currentLogoUrl: string | null;
  onPick: (file: File | null) => void;
  disabled?: boolean;
}

/**
 * انتخاب لوگو. فایل انتخاب‌شده را به والد می‌دهد (onPick).
 * پیش‌نمایش محلی با URL.createObjectURL.
 */
export function LogoUploader({ currentLogoUrl, onPick, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setPreview(null);
      onPick(null);
      return;
    }
    // اعتبارسنجی
    if (!file.type.startsWith("image/")) {
      setError("فایل باید تصویر باشد.");
      onPick(null);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("حجم تصویر نباید بیشتر از ۲ مگابایت باشد.");
      onPick(null);
      return;
    }
    setPreview(URL.createObjectURL(file));
    onPick(file);
  };

  const clear = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setError(null);
    onPick(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const src = preview ?? currentLogoUrl;

  return (
    <div className="space-y-2">
      <Label>لوگوی سازمان</Label>
      <div className="flex items-center gap-3">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-md border bg-muted">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="لوگو" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-muted-foreground">بدون لوگو</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
          >
            <Upload className="me-1 h-4 w-4" />
            انتخاب تصویر
          </Button>
          {preview && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clear}
              disabled={disabled}
            >
              <X className="me-1 h-4 w-4" />
              لغو
            </Button>
          )}
        </div>
        <Input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleChange}
        />
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}