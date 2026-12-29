export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-10">
      <div className="flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-lg bg-primary text-base font-bold text-primary-foreground">
          ه
        </span>
        <span className="text-lg font-bold">سامانه مدیریتی هورنو</span>
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
