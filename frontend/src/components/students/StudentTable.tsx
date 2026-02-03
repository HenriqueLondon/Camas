import { Student } from '@/types';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Edit2, Trash2, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StudentTableProps {
  students: Student[];
  onEdit?: (student: Student) => void;
  onDelete?: (student: Student) => void;
  onView?: (student: Student) => void;
  onCheckInChange?: (student: Student, value: boolean) => void;
  onCheckOutChange?: (student: Student, value: boolean) => void;
  onKeyDeliveredChange?: (student: Student, value: boolean) => void;
  onPaymentConfirmedChange?: (student: Student, value: boolean) => void;
  isReceptionView?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
}

export function StudentTable({
  students,
  onEdit,
  onDelete,
  onView,
  onCheckInChange,
  onCheckOutChange,
  onKeyDeliveredChange,
  onPaymentConfirmedChange,
  isReceptionView = false,
  canEdit = true,
  canDelete = true,
}: StudentTableProps) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Nome</TableHead>
            <TableHead className="font-semibold">Código Curso</TableHead>
            <TableHead className="font-semibold">Tipo Estadia</TableHead>
            <TableHead className="font-semibold">Quarto</TableHead>
            <TableHead className="font-semibold">Entrada</TableHead>
            <TableHead className="font-semibold">Saída</TableHead>
            {(isReceptionView || canEdit) && (
              <>
                <TableHead className="font-semibold text-center">Check-in</TableHead>
                <TableHead className="font-semibold text-center">Chave</TableHead>
                <TableHead className="font-semibold text-center">Pagamento</TableHead>
                <TableHead className="font-semibold text-center">Check-out</TableHead>
              </>
            )}
            <TableHead className="font-semibold text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.map((student, index) => (
            <TableRow 
              key={student.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              <TableCell className="font-medium">{student.nome}</TableCell>
              <TableCell>
                <code className="px-2 py-1 rounded bg-muted text-sm">
                  {student.codigo_curso}
                </code>
              </TableCell>
              <TableCell>
                <Badge variant={student.tipo_estadia === 'Longa' ? 'default' : 'secondary'}>
                  {student.tipo_estadia}
                </Badge>
              </TableCell>
              <TableCell>
                {student.quarto_id ? (
                  <span className="text-primary font-medium">
                    Q{student.quarto_id.split('-')[1]}
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {new Date(student.data_entrada).toLocaleDateString('pt-PT')}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {new Date(student.data_saida).toLocaleDateString('pt-PT')}
              </TableCell>
              {(isReceptionView || canEdit) && (
                <>
                  <TableCell className="text-center">
                    <Checkbox
                      checked={student.checkin}
                      onCheckedChange={(checked) => onCheckInChange?.(student, !!checked)}
                      disabled={!isReceptionView && !canEdit}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Checkbox
                      checked={student.chave_entregue}
                      onCheckedChange={(checked) => onKeyDeliveredChange?.(student, !!checked)}
                      disabled={(!isReceptionView && !canEdit) || !student.checkin}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Checkbox
                      checked={student.pagamento_confirmado}
                      onCheckedChange={(checked) => onPaymentConfirmedChange?.(student, !!checked)}
                      disabled={!isReceptionView && !canEdit}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Checkbox
                      checked={student.checkout}
                      onCheckedChange={(checked) => onCheckOutChange?.(student, !!checked)}
                      disabled={(!isReceptionView && !canEdit) || !student.checkin}
                    />
                  </TableCell>
                </>
              )}
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onView?.(student)}
                    className="h-8 w-8"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  {canEdit && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit?.(student)}
                      className="h-8 w-8"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete?.(student)}
                      className="h-8 w-8 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
          {students.length === 0 && (
            <TableRow>
              <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
                Nenhum formando encontrado
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
