import { RoomStatus } from '@/types';
import { cn } from '@/lib/utils';

interface RoomStatusFilterProps {
  value: RoomStatus | 'all';
  onChange: (value: RoomStatus | 'all') => void;
  counts: Record<RoomStatus | 'all', number>;
}

const statusOptions: { value: RoomStatus | 'all'; label: string; emoji: string }[] = [
  { value: 'all', label: 'Todos', emoji: '📋' },
  { value: 'Disponivel', label: 'Disponível', emoji: '🟢' },
  { value: 'Ocupado', label: 'Ocupado', emoji: '🔴' },
  { value: 'A_Limpar', label: 'A Limpar', emoji: '🟡' },
  { value: 'Indisponivel', label: 'Indisponível', emoji: '⚫' },
  { value: 'Manutencao', label: 'Manutenção', emoji: '🔧' },
];

export function RoomStatusFilter({ value, onChange, counts }: RoomStatusFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {statusOptions.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
            value === option.value
              ? "bg-primary text-primary-foreground shadow-soft"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          )}
        >
          <span>{option.emoji}</span>
          {option.label}
          <span className={cn(
            "ml-1 px-1.5 py-0.5 rounded text-xs",
            value === option.value
              ? "bg-primary-foreground/20"
              : "bg-muted"
          )}>
            {counts[option.value]}
          </span>
        </button>
      ))}
    </div>
  );
}
