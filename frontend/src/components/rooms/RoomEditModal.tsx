import { useState, useEffect } from 'react';
import { Room, RoomStatus, RoomType } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { DoorOpen, Users, Key } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface RoomEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: Room | null;
  onSave: (roomId: string, newStatus: RoomStatus, newTipo?: RoomType) => void;
}

const statusOptions: { value: RoomStatus; label: string; emoji: string; description: string }[] = [
  { value: 'Disponivel', label: 'Disponível', emoji: '🟢', description: 'Quarto disponível para alocação' },
  { value: 'Indisponivel', label: 'Indisponível', emoji: '⚫', description: 'Quarto temporariamente indisponível' },
  { value: 'Manutencao', label: 'Manutenção', emoji: '🔧', description: 'Quarto em manutenção' },
];

const tipoOptions: { value: RoomType; label: string; emoji: string }[] = [
  { value: 'Feminino', label: 'Feminino', emoji: '♀️' },
  { value: 'Masculino', label: 'Masculino', emoji: '♂️' },
];

// Quartos que podem trocar de género
const SWITCHABLE_ROOMS = [9, 10];

export function RoomEditModal({ open, onOpenChange, room, onSave }: RoomEditModalProps) {
  const { toast } = useToast();
  const [selectedStatus, setSelectedStatus] = useState<RoomStatus>('Disponivel');
  const [selectedTipo, setSelectedTipo] = useState<RoomType>('Feminino');

  useEffect(() => {
    if (room) {
      setSelectedStatus(room.estado);
      setSelectedTipo(room.tipo);
    }
  }, [room]);

  if (!room) return null;

  const occupantCount = room.occupants?.length || 0;
  const canSwitchTipo = SWITCHABLE_ROOMS.includes(room.numero);

  const handleSave = () => {
    const statusLabel = statusOptions.find(s => s.value === selectedStatus)?.label;
    const tipoChanged = canSwitchTipo && selectedTipo !== room.tipo;

    onSave(room.id, selectedStatus, canSwitchTipo ? selectedTipo : undefined);

    const parts: string[] = [];
    if (selectedStatus !== room.estado) parts.push(`estado → "${statusLabel}"`);
    if (tipoChanged) parts.push(`género → "${selectedTipo}"`);

    toast({
      title: 'Quarto atualizado',
      description: parts.length > 0
        ? `Quarto ${room.numero}: ${parts.join(', ')}`
        : `Quarto ${room.numero} guardado sem alterações.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <DoorOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <span>Quarto {room.numero}</span>
              <p className="text-sm font-normal text-muted-foreground">{selectedTipo}</p>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* Room Info */}
        <div className="flex items-center gap-4 py-3 border-b">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{occupantCount}/{room.capacidade}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Key className="w-4 h-4" />
            <span>{occupantCount} chaves</span>
          </div>
        </div>

        {/* Tipo Selection - only for rooms 9 and 10 */}
        {canSwitchTipo && (
          <div className="space-y-3 py-2">
            <Label className="text-sm font-medium">Género do Quarto</Label>
            <div className="grid grid-cols-2 gap-2">
              {tipoOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setSelectedTipo(option.value)}
                  className={cn(
                    "flex items-center justify-center gap-2 p-3 rounded-lg border text-sm font-medium transition-all duration-200",
                    selectedTipo === option.value
                      ? option.value === 'Feminino'
                        ? "border-pink-500 bg-pink-50 text-pink-700 ring-1 ring-pink-500"
                        : "border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500"
                      : "border-border hover:bg-muted/50"
                  )}
                >
                  <span>{option.emoji}</span>
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Status Selection */}
        <div className="space-y-3 py-2">
          <Label className="text-sm font-medium">Estado do Quarto</Label>
          <div className="space-y-2">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedStatus(option.value)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all duration-200",
                  selectedStatus === option.value
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:bg-muted/50"
                )}
              >
                <span className="text-lg">{option.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{option.label}</p>
                  <p className="text-xs text-muted-foreground">{option.description}</p>
                </div>
                {selectedStatus === option.value && (
                  <Badge variant="default" className="text-xs">Selecionado</Badge>
                )}
              </button>
            ))}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>
            Guardar Alterações
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
