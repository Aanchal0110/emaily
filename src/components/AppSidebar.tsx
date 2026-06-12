import {
  LayoutDashboard, Users, FileText, RefreshCw, Settings, X, Zap,
} from 'lucide-react';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'leads', label: 'Leads', icon: Users },
  { id: 'quotations', label: 'Quotations', icon: FileText },
  { id: 'crm-sync', label: 'CRM Sync', icon: RefreshCw },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface AppSidebarProps {
  collapsed: boolean;
  mobileOpen?: boolean;
  onToggle: () => void;
  onNavigate: (page: string) => void;
  currentPage: string;
}

export function AppSidebar({ mobileOpen, onToggle, onNavigate, currentPage }: AppSidebarProps) {
  return (
    <aside
      className={`bg-card border-r border-border flex flex-col w-64 flex-shrink-0 transition-transform duration-300
        fixed inset-y-0 left-0 z-40 lg:static lg:translate-x-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg text-foreground">QuoteAI</span>
        </div>
        <button onClick={onToggle} className="lg:hidden p-2 rounded-lg hover:bg-muted">
          <X className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1">
        {menuItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
