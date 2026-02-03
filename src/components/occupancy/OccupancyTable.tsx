import { Room, Student, PERMISSIONS, UserRole } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Pencil, CreditCard, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface OccupancyTableProps {
  rooms: Room[];
  students: Student[];
  userRole: UserRole;
  onRegister: (room: Room) => void;
  onEdit: (student: Student, room: Room) => void;
  onPayment: (student: Student) => void;
  onDetails: (student: Student, room: Room) => void;
}

const getStatusColor = (room: Room, student?: Student) => {
  if (room.estado === 'Indisponivel') return 'bg-destructive text-destructive-foreground';
  if (room.estado === 'Disponivel' || !student) return 'bg-muted text-muted-foreground';
  if (student && student.payment_status === 'Pendente') return 'bg-status-cleaning text-foreground';
  return 'bg-status-available text-primary-foreground';
};

const getStatusLabel = (room: Room, student?: Student) => {
  if (room.estado === 'Indisponivel') return 'Indisponível';
  if (room.estado === 'Disponivel' || !student) return 'Vago';
  if (student && student.payment_status === 'Pendente') return 'Pagamento Pendente';
  return 'Ocupado';
};

export function OccupancyTable({
  rooms,
  students,
  userRole,
  onRegister,
  onEdit,
  onPayment,
  onDetails,
}: OccupancyTableProps) {
  const canManage = PERMISSIONS.canManageOccupations(userRole);
  const canConfirmPayment = PERMISSIONS.canConfirmPayment(userRole);

  const getStudentForRoom = (roomId: string): Student | undefined => {
    return students.find(s => s.quarto_id === roomId && !s.checkout);
  };

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="text-base font-semibold w-24">Quarto</TableHead>
            <TableHead className="text-base font-semibold">Nome</TableHead>
            <TableHead className="text-base font-semibold">Curso / Datas</TableHead>
            <TableHead className="text-base font-semibold w-36">Estado</TableHead>
            <TableHead className="text-base font-semibold text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rooms.map((room) => {
            const student = getStudentForRoom(room.id);
            const statusColor = getStatusColor(room, student);
            const statusLabel = getStatusLabel(room, student);

            return (
              <TableRow key={room.id} className="hover:bg-muted/30">
                <TableCell className="text-base font-medium">
                  {room.numero}
                </TableCell>
                <TableCell className="text-base">
                  {student ? student.nome : '-'}
                </TableCell>
                <TableCell className="text-base">
                  {student ? (
                    <div className="space-y-1">
                      <div className="font-medium">{student.codigo_curso}</div>
                      <div className="text-sm text-muted-foreground">
                        {format(new Date(student.data_entrada), "dd/MM/yyyy", { locale: pt })} - {format(new Date(student.data_saida), "dd/MM/yyyy", { locale: pt })}
                      </div>
                    </div>
                  ) : '-'}
                </TableCell>
                <TableCell>
                  <Badge className={cn("text-sm px-3 py-1", statusColor)}>
                    {statusLabel}
                  </Badge>
                </TableCell>
                <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      {room.estado !== 'Indisponivel' && !student && canManage && (
                        <Button
                          size="lg"
                          variant="outline"
                          onClick={() => onRegister(room)}
                          className="text-sm h-10 px-4"
                        >
                          <UserPlus className="w-4 h-4 mr-2" />
                          Registar
                        </Button>
                      )}
                      {student && canManage && (
                        <Button
                          size="lg"
                          variant="outline"
                          onClick={() => onEdit(student, room)}
                          className="text-sm h-10 px-4"
                        >
                          <Pencil className="w-4 h-4 mr-2" />
                          Editar
                        </Button>
                      )}
                      {student && (canConfirmPayment || canManage) && (
                        <Button
                          size="lg"
                          variant={student.payment_status === 'Pendente' ? 'default' : 'outline'}
                          onClick={() => onPayment(student)}
                          className="text-sm h-10 px-4"
                        >
                          <CreditCard className="w-4 h-4 mr-2" />
                          Pagamento
                        </Button>
                      )}
                      {student && (
                        <Button
                          size="lg"
                          variant="outline"
                          onClick={() => onDetails(student, room)}
                          className="text-sm h-10 px-4"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Detalhes
                        </Button>
                      )}
                    </div>
                  </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
