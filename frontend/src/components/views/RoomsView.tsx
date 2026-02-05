import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { RoomGrid } from '@/components/rooms/RoomGrid';
import { RoomStatusFilter } from '@/components/rooms/RoomStatusFilter';
import { RoomEditModal } from '@/components/rooms/RoomEditModal';
import { Room, RoomStatus, RoomType, ApiRoom, ApiBed, ApiAllocation, ApiStudent } from '@/types';
import { adaptApiRoom } from '@/utils/adapters';
import { roomApi, bedApi, allocationApi, studentApi } from '@/api';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export function RoomsView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [filter, setFilter] = useState<RoomStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);

  const [apiRooms, setApiRooms] = useState<ApiRoom[]>([]);
  const [apiBeds, setApiBeds] = useState<ApiBed[]>([]);
  const [apiAllocations, setApiAllocations] = useState<ApiAllocation[]>([]);
  const [apiStudents, setApiStudents] = useState<ApiStudent[]>([]);

  const canEdit = user?.role === 'ADMIN' || user?.role === 'ADMINISTRACAO';

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [roomsData, bedsData, allocData, studentsData] = await Promise.all([
        roomApi.getAll(),
        bedApi.getAll(),
        allocationApi.getActive(),
        studentApi.getAll(),
      ]);
      setApiRooms(roomsData);
      setApiBeds(bedsData);
      setApiAllocations(allocData);
      setApiStudents(studentsData);
    } catch (error: any) {
      console.error('Erro ao carregar quartos:', error);
      toast({
        title: 'Erro',
        description: 'Nao foi possivel carregar os quartos.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const rooms: Room[] = useMemo(() => {
    return apiRooms.map(r => adaptApiRoom(r, apiBeds, apiAllocations, apiStudents));
  }, [apiRooms, apiBeds, apiAllocations, apiStudents]);

  const filteredRooms = useMemo(() => {
    let result = rooms;
    if (search) {
      result = result.filter(room => room.numero.toString().includes(search));
    }
    return result;
  }, [rooms, search]);

  const statusCounts = useMemo(() => ({
    all: rooms.length,
    Disponivel: rooms.filter(r => r.estado === 'Disponivel').length,
    Ocupado: rooms.filter(r => r.estado === 'Ocupado').length,
    A_Limpar: rooms.filter(r => r.estado === 'A_Limpar').length,
    Indisponivel: rooms.filter(r => r.estado === 'Indisponivel').length,
    Manutencao: rooms.filter(r => r.estado === 'Manutencao').length,
  }), [rooms]);

  const handleRoomClick = (room: Room) => {
    if (canEdit) {
      setSelectedRoom(room);
      setEditModalOpen(true);
    }
  };

  const handleSaveRoom = async (roomId: string, newStatus: RoomStatus, newTipo?: RoomType) => {
    const apiRoom = apiRooms.find(r => String(r.id) === roomId);
    if (!apiRoom) return;

    const estadoMap: Record<string, string> = {
      'Disponivel': 'DISPONIVEL',
      'Indisponivel': 'INDISPONIVEL',
      'Manutencao': 'MANUTENCAO',
      'Ocupado': 'DISPONIVEL',
      'A_Limpar': 'DISPONIVEL',
    };

    const generoMap: Record<string, string> = {
      'Feminino': 'F',
      'Masculino': 'M',
    };

    try {
      const updateData: Partial<ApiRoom> = {
        estado: estadoMap[newStatus] as any,
      };
      if (newTipo) {
        updateData.genero = generoMap[newTipo] as any;
      }
      await roomApi.update(apiRoom.id, updateData);
      toast({ title: 'Quarto atualizado', description: `Quarto ${apiRoom.numero} atualizado.` });
      await fetchData();
    } catch (error: any) {
      toast({ title: 'Erro', description: error.message, variant: 'destructive' });
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">A carregar quartos...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestao de Quartos</h1>
          <p className="text-muted-foreground">Gerir quartos e atribuicoes</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Pesquisar por numero..."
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

      <RoomGrid
        rooms={filteredRooms}
        filter={filter}
        isCleaningView={false}
        onRoomClick={handleRoomClick}
      />

      {canEdit && (
        <RoomEditModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          room={selectedRoom}
          onSave={handleSaveRoom}
        />
      )}
    </div>
  );
}
