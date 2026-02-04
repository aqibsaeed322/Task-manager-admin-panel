import { ReactNode, useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { cn } from "@/lib/utils";

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div
        className={cn(
          "transition-all duration-300",
          "ml-0",
          sidebarCollapsed ? "md:ml-20" : "md:ml-64"
        )}
      >
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="p-4 sm:p-6 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
