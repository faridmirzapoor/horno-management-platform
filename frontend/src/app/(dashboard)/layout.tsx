import { AuthGuard } from "@/core/auth/auth-provider";
import { SidebarInset, SidebarProvider } from "@/shared/ui/sidebar";
import { AppSidebar } from "@/layouts/app-sidebar";
import { Topbar } from "@/layouts/topbar";
import { NotificationsSocketProvider } from "@/modules/notifications/components/notifications-socket-provider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <SidebarProvider>
        <NotificationsSocketProvider />
        <AppSidebar />
        <SidebarInset className="flex h-svh flex-col overflow-hidden bg-muted/30">
          <Topbar />
          <main className="min-h-0 flex-1 overflow-y-auto custom-scrollbar">
            <div className="mx-auto w-full max-w-7xl p-4 md:p-8">
              {children}
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </AuthGuard>
  );
}
