import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Room, Student } from '@/types';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { User, Calendar, BookOpen, CreditCard, Key, CheckCircle } from 'lucide-react';

interface StudentDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student | null;
  room: Room | null;
}

export function StudentDetailsModal({ open, onOpenChange, student, room }: StudentDetailsModalProps) {
  if (!student || !room) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <User className="w-5 h-5" />
            Detalhes do Formando
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Nome</p>
              <p className="text-base font-medium">{student.nome}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Quarto</p>
              <p className="text-base font-medium">{room.numero} ({room.tipo})</p>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Curso
            </p>
            <p className="text-base font-medium">{student.codigo_curso}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Entrada
              </p>
              <p className="text-base font-medium">
                {format(new Date(student.data_entrada), "dd/MM/yyyy", { locale: pt })}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Saída
              </p>
              <p className="text-base font-medium">
                {format(new Date(student.data_saida), "dd/MM/yyyy", { locale: pt })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Badge variant={student.checkin ? 'default' : 'secondary'} className="text-sm px-3 py-1">
              <CheckCircle className="w-3 h-3 mr-1" />
              Check-in {student.checkin ? '✓' : '✗'}
            </Badge>
            <Badge variant={student.chave_entregue ? 'default' : 'secondary'} className="text-sm px-3 py-1">
              <Key className="w-3 h-3 mr-1" />
              Chave {student.chave_entregue ? '✓' : '✗'}
            </Badge>
            <Badge 
              variant={student.payment_status === 'Pago' ? 'default' : 'destructive'} 
              className="text-sm px-3 py-1"
            >
              <CreditCard className="w-3 h-3 mr-1" />
              {student.payment_status === 'Pago' ? 'Pago' : 'Pendente'} ({student.valor}€)
            </Badge>
          </div>

          {student.observacoes && (
            <div className="space-y-1 pt-2 border-t">
              <p className="text-sm text-muted-foreground">Observações</p>
              <p className="text-base">{student.observacoes}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
