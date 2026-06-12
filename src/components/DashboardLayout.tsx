import { ReactNode, useState } from 'react';
import { AppSidebar } from './AppSidebar';
import { DashboardHeader } from './DashboardHeader';

interface DashboardLayoutProps {
  children: ReactNode;
  onNavigate: (page: string) => void;
  currentPage: string;
}

export function DashboardLayout({ children, onNavigate, currentPage }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-foreground/40 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <AppSidebar
        collapsed={false}
        mobileOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(false)}
        onNavigate={(page) => { onNavigate(page); setSidebarOpen(false); }}
        currentPage={currentPage}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-auto p-3 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
