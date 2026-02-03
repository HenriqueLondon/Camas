import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { RoomGrid } from '@/components/rooms/RoomGrid';
import { RoomStatusFilter } from '@/components/rooms/RoomStatusFilter';
import { mockRooms } from '@/data/mockData';
import { RoomStatus } from '@/types';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function RoomsView() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<RoomStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  const canCreate = user?.role === 'Admin';

  const filteredRooms = mockRooms.filter(room => {
    if (search) {
      return room.numero.toString().includes(search);
    }
    return true;
  });

  const statusCounts = {
    all: mockRooms.length,
    Disponivel: mockRooms.filter(r => r.estado === 'Disponivel').length,
    Ocupado: mockRooms.filter(r => r.estado === 'Ocupado').length,
    A_Limpar: mockRooms.filter(r => r.estado === 'A_Limpar').length,
    Indisponivel: mockRooms.filter(r => r.estado === 'Indisponivel').length,
    Manutencao: mockRooms.filter(r => r.estado === 'Manutencao').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Gestão de Quartos
          </h1>
          <p className="text-muted-foreground">
            Gerir quartos e atribuições
          </p>
        </div>
        {canCreate && (
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Novo Quarto
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisar por número..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <RoomStatusFilter 
        value={filter} 
        onChange={setFilter} 
        counts={statusCounts}
      />

      {/* Room Grid */}
      <RoomGrid 
        rooms={filteredRooms} 
        filter={filter}
        isCleaningView={false}
        onRoomClick={(room) => console.log('Room clicked:', room)}
      />
    </div>
  );
}
