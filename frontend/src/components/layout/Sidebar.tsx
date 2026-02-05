import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
  DoorOpen,
  Users,
  FileText,
  Settings,
  LogOut,
  Building2,
  ClipboardList,
  CreditCard,
  BedDouble,
  StickyNote,
  LogIn,
  KeyRound
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { user, logout } = useAuth();

  const getMenuItems = () => {
    switch (user?.role) {
      case 'ADMIN':
        return [
            { id: 'students', label: 'Formandos', icon: Users },

          { id: 'occupancy', label: 'Ocupacao', icon: BedDouble },
          { id: 'rooms', label: 'Quartos', icon: DoorOpen },
          { id: 'checkin', label: 'Check-in', icon: LogIn },
          { id: 'checkout', label: 'Check-out', icon: KeyRound },
          { id: 'reports', label: 'Relatorios', icon: FileText },
          { id: 'history', label: 'Historico', icon: ClipboardList },
          { id: 'cleaning', label: 'Limpeza', icon: StickyNote },
          { id: 'users', label: 'Utilizadores', icon: Settings },
        ];
      case 'ADMINISTRACAO':
        return [
            { id: 'students', label: 'Formandos', icon: Users },
          { id: 'occupancy', label: 'Ocupacao', icon: BedDouble },
          { id: 'rooms', label: 'Quartos', icon: DoorOpen },

          { id: 'checkin', label: 'Check-in', icon: LogIn },
          { id: 'checkout', label: 'Check-out', icon: KeyRound },
          { id: 'reports', label: 'Relatorios', icon: FileText },
          { id: 'history', label: 'Historico', icon: ClipboardList },
          { id: 'cleaning', label: 'Limpeza', icon: StickyNote },

        ];
      case 'RECECAO':
        return [
          { id: 'checkin', label: 'Check-in', icon: LogIn },
          { id: 'checkout', label: 'Check-out', icon: KeyRound },
          { id: 'students', label: 'Formandos', icon: Users },
        ];
      case 'CONTABILIDADE':
        return [
          { id: 'reports', label: 'Relatorios', icon: FileText },
          { id: 'history', label: 'Historico', icon: ClipboardList },
        ];
      case 'LIMPEZA':
        return [
          { id: 'cleaning', label: 'Mapa de Limpeza', icon: StickyNote },
        ];
      default:
        return [
          { id: 'occupancy', label: 'Ocupacao', icon: BedDouble },
        ];
    }
  };

  const menuItems = getMenuItems();

  const getRoleColor = () => {
    switch (user?.role) {
      case 'ADMIN': return 'bg-role-admin';
      case 'ADMINISTRACAO': return 'bg-indigo-600';
      case 'RECECAO': return 'bg-role-rececao';
      case 'CONTABILIDADE': return 'bg-role-contabilidade';
      case 'LIMPEZA': return 'bg-emerald-600';
      default: return 'bg-primary';
    }
  };

  const getRoleLabel = () => {
    switch (user?.role) {
      case 'ADMIN': return 'Administrador';
      case 'ADMINISTRACAO': return 'Administracao';
      case 'RECECAO': return 'Rececao';
      case 'CONTABILIDADE': return 'Contabilidade';
      case 'LIMPEZA': return 'Limpeza';
      default: return user?.role || '';
    }
  };

  return (
    <aside className="w-64 h-screen bg-sidebar flex flex-col border-r border-sidebar-border">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sidebar-primary flex items-center justify-center">
            <Building2 className="w-6 h-6 text-sidebar-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-sidebar-foreground">SIGAC</h1>
            <p className="text-xs text-sidebar-foreground/60">Gestao de Residencia</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-primary-foreground text-sm font-medium", getRoleColor())}>
            {user?.name?.charAt(0) || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{user?.name}</p>
            <p className="text-xs text-sidebar-foreground/60">{getRoleLabel()}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              activeTab === item.id
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
            )}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-sidebar-border">
        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
          onClick={logout}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Terminar Sessao
        </Button>
      </div>
    </aside>
  );
}
