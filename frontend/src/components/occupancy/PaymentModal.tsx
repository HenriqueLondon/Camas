import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Student } from '@/types';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { CreditCard, Receipt, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student | null;
  onMarkAsPaid: (student: Student) => void;
  onGenerateReceipt: (student: Student) => void;
}

export function PaymentModal({ 
  open, 
  onOpenChange, 
  student, 
  onMarkAsPaid,
  onGenerateReceipt 
}: PaymentModalProps) {
  const { toast } = useToast();

  if (!student) return null;

  const handleMarkAsPaid = () => {
    onMarkAsPaid(student);
    toast({
      title: 'Pagamento confirmado',
      description: `Pagamento de ${student.nome} marcado como pago.`,
    });
    onOpenChange(false);
  };

  const handleGenerateReceipt = () => {
    onGenerateReceipt(student);
    toast({
      title: 'Recibo gerado',
      description: 'O recibo foi gerado com sucesso.',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Gestão de Pagamento
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="p-4 rounded-lg bg-muted/50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Nome:</span>
              <span className="font-medium">{student.nome}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Período:</span>
              <span className="font-medium text-sm">
                {format(new Date(student.data_entrada), "dd/MM", { locale: pt })} - {format(new Date(student.data_saida), "dd/MM/yyyy", { locale: pt })}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Valor:</span>
              <span className="font-bold text-lg">€{student.valor.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Estado:</span>
              <Badge 
                variant={student.payment_status === 'Pago' ? 'default' : 'destructive'}
                className="text-sm"
              >
                {student.payment_status}
              </Badge>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {student.payment_status === 'Pendente' && (
            <Button onClick={handleMarkAsPaid} className="w-full sm:w-auto text-base h-11">
              <CheckCircle className="w-4 h-4 mr-2" />
              Marcar como Pago
            </Button>
          )}
          <Button 
            variant="outline" 
            onClick={handleGenerateReceipt}
            className="w-full sm:w-auto text-base h-11"
          >
            <Receipt className="w-4 h-4 mr-2" />
            Gerar Recibo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
