import { Room, RoomStatus } from '@/types';
import { RoomCard } from './RoomCard';
import { cn } from '@/lib/utils';

interface RoomGridProps {
  rooms: Room[];
  onRoomClick?: (room: Room) => void;
  isCleaningView?: boolean;
  filter?: RoomStatus | 'all';
}

export function RoomGrid({ rooms, onRoomClick, isCleaningView = false, filter = 'all' }: RoomGridProps) {
  const filteredRooms = filter === 'all' 
    ? rooms 
    : rooms.filter(room => room.estado === filter);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {filteredRooms.map((room, index) => (
        <div 
          key={room.id} 
          style={{ animationDelay: `${index * 50}ms` }}
          className="animate-fade-in"
        >
          <RoomCard
            room={room}
            onClick={() => onRoomClick?.(room)}
            isCleaningView={isCleaningView}
          />
        </div>
      ))}
      {filteredRooms.length === 0 && (
        <div className="col-span-full text-center py-12 text-muted-foreground">
          Nenhum quarto encontrado
        </div>
      )}
    </div>
  );
}
