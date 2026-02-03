import { useAuth } from '@/contexts/AuthContext';
import { StatsCard } from './StatsCard';
import { RoomGrid } from '@/components/rooms/RoomGrid';
import { mockRooms, mockStudents } from '@/data/mockData';
import { DoorOpen, Users, Key, Euro, CheckCircle, Clock } from 'lucide-react';

export function Dashboard() {
  const { user } = useAuth();

  const roomStats = {
    total: mockRooms.length,
    available: mockRooms.filter(r => r.estado === 'Disponivel').length,
    occupied: mockRooms.filter(r => r.estado === 'Ocupado').length,
    cleaning: mockRooms.filter(r => r.estado === 'A_Limpar').length,
  };

  const studentStats = {
    total: mockStudents.length,
    checkedIn: mockStudents.filter(s => s.checkin).length,
    pendingPayment: mockStudents.filter(s => !s.pagamento_confirmado).length,
    longStay: mockStudents.filter(s => s.tipo_estadia === 'Longa').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Bem-vindo, {user?.username}
        </h1>
        <p className="text-muted-foreground">
          Visão geral do sistema de gestão da residência
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total de Quartos"
          value={roomStats.total}
          subtitle={`${roomStats.available} disponíveis`}
          icon={DoorOpen}
          variant="default"
        />
        <StatsCard
          title="Formandos Ativos"
          value={studentStats.total}
          subtitle={`${studentStats.checkedIn} com check-in`}
          icon={Users}
          variant="info"
        />
        <StatsCard
          title="Quartos Ocupados"
          value={roomStats.occupied}
          subtitle={`${roomStats.cleaning} a limpar`}
          icon={CheckCircle}
          variant="danger"
        />
        <StatsCard
          title="Estadias Longas"
          value={studentStats.longStay}
          subtitle="Prioridade máxima"
          icon={Clock}
          variant="success"
        />
      </div>

      {/* Quick Room Overview */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold text-card-foreground mb-4">
          Visão Rápida dos Quartos
        </h2>
        <RoomGrid 
          rooms={mockRooms.slice(0, 8)} 
          isCleaningView={false}
        />
      </div>
    </div>
  );
}
