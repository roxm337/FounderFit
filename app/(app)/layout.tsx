import { AppHeader } from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="app-frame">
      <AppSidebar />
      <div className="app-content">
        <AppHeader />
        <main className="page-stage">{children}</main>
      </div>
    </div>
  );
}
