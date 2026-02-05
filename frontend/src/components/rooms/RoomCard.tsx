import { Room, RoomStatus } from '@/types';
import { cn } from '@/lib/utils';
import { DoorOpen, Users, Key } from 'lucide-react';

interface RoomCardProps {
  room: Room;
  onClick?: () => void;
  isCleaningView?: boolean;
}

const statusConfig: Record<RoomStatus, { label: string; className: string; emoji: string }> = {
  Disponivel: { label: 'Disponível', className: 'bg-status-available', emoji: '🟢' },
  Ocupado: { label: 'Ocupado', className: 'bg-status-occupied', emoji: '🔴' },
  A_Limpar: { label: 'A Limpar', className: 'bg-status-cleaning', emoji: '🟡' },
  Indisponivel: { label: 'Indisponível', className: 'bg-status-unavailable', emoji: '⚫' },
  Manutencao: { label: 'Manutenção', className: 'bg-status-unavailable', emoji: '🔧' },
};

export function RoomCard({ room, onClick, isCleaningView = false }: RoomCardProps) {
  const status = statusConfig[room.estado];
  const occupantCount = room.camas?.filter(b => b.ocupado).length || room.occupants?.length || 0;

  return (
    <div
      onClick={!isCleaningView ? onClick : undefined}
      className={cn(
        "relative rounded-xl border p-4 transition-all duration-200 animate-fade-in",
        room.tipo === 'Feminino' && "border-pink-200 bg-pink-50/40",
        room.tipo === 'Masculino' && "border-blue-200 bg-blue-50/40",
        !isCleaningView && "cursor-pointer hover:shadow-soft hover:scale-[1.02]",
        isCleaningView && "cursor-default"
      )}
    >
      {/* Status indicator */}
      <div className={cn(
        "absolute top-3 right-3 w-3 h-3 rounded-full",
        status.className
      )} />

      {/* Room number */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <DoorOpen className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-card-foreground">Quarto {room.numero}</h3>
          <p className="text-xs text-muted-foreground">{room.tipo}</p>
        </div>
      </div>

      {/* Status badge */}
      <div className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium mb-3",
        room.estado === 'Disponivel' && "bg-status-available/10 text-status-available",
        room.estado === 'Ocupado' && "bg-status-occupied/10 text-status-occupied",
        room.estado === 'A_Limpar' && "bg-status-cleaning/10 text-status-cleaning",
        room.estado === 'Indisponivel' && "bg-status-unavailable/10 text-muted-foreground",
        room.estado === 'Manutencao' && "bg-status-unavailable/10 text-muted-foreground"
      )}>
        <span>{status.emoji}</span>
        {status.label}
      </div>

      {/* Capacity info */}
      {!isCleaningView && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{occupantCount}/{room.capacidade}</span>
          </div>
          <div className="flex items-center gap-1">
            <Key className="w-4 h-4" />
            <span>{occupantCount} chaves</span>
          </div>
        </div>
      )}
    </div>
  );
}
