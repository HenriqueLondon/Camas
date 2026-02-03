import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Room, Student } from '@/types';
import { useToast } from '@/hooks/use-toast';

interface StayRegistrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: Room | null;
  existingStudent?: Student | null;
  onSave: (data: Partial<Student>) => void;
}

export function StayRegistrationModal({ 
  open, 
  onOpenChange, 
  room,
  existingStudent,
  onSave 
}: StayRegistrationModalProps) {
  const { toast } = useToast();
  const [nome, setNome] = useState(existingStudent?.nome || '');
  const [codigoCurso, setCodigoCurso] = useState(existingStudent?.codigo_curso || '');
  const [observacoes, setObservacoes] = useState(existingStudent?.observacoes || '');
  const [dataEntrada, setDataEntrada] = useState<Date | undefined>(
    existingStudent?.data_entrada ? new Date(existingStudent.data_entrada) : undefined
  );
  const [dataSaida, setDataSaida] = useState<Date | undefined>(
    existingStudent?.data_saida ? new Date(existingStudent.data_saida) : undefined
  );
  const [aPagar, setAPagar] = useState(!existingStudent?.pagamento_confirmado);

  const handleSave = () => {
    // Validation
    if (!nome.trim()) {
      toast({ title: 'Erro', description: 'Nome é obrigatório', variant: 'destructive' });
      return;
    }
    if (!codigoCurso.trim()) {
      toast({ title: 'Erro', description: 'Código do curso é obrigatório', variant: 'destructive' });
      return;
    }
    if (!dataEntrada) {
      toast({ title: 'Erro', description: 'Data de entrada é obrigatória', variant: 'destructive' });
      return;
    }
    if (!dataSaida) {
      toast({ title: 'Erro', description: 'Data de saída é obrigatória', variant: 'destructive' });
      return;
    }
    if (dataSaida <= dataEntrada) {
      toast({ title: 'Erro', description: 'Data de saída deve ser posterior à entrada', variant: 'destructive' });
      return;
    }

    onSave({
      id: existingStudent?.id || `student-${Date.now()}`,
      nome,
      codigo_curso: codigoCurso,
      observacoes,
      data_entrada: dataEntrada.toISOString().split('T')[0],
      data_saida: dataSaida.toISOString().split('T')[0],
      quarto_id: room?.id || null,
      valor: aPagar ? 20 : 0,
      tipo_estadia: 'Curta',
      checkin: false,
      checkout: false,
      chave_entregue: false,
      pagamento_confirmado: !aPagar,
      payment_status: aPagar ? 'Pendente' : 'Pago',
    });

    // Reset form
    setNome('');
    setCodigoCurso('');
    setObservacoes('');
    setDataEntrada(undefined);
    setDataSaida(undefined);
    setAPagar(true);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {existingStudent ? 'Editar Estadia' : 'Registar Estadia'}
            {room && <span className="text-muted-foreground ml-2">- Quarto {room.numero}</span>}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-5 py-4">
          <div className="grid gap-2">
            <Label htmlFor="nome" className="text-base font-medium">Nome</Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Nome completo"
              className="text-base h-11"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="curso" className="text-base font-medium">Código do Curso</Label>
            <Input
              id="curso"
              value={codigoCurso}
              onChange={(e) => setCodigoCurso(e.target.value)}
              placeholder="Ex: INF-2024-001"
              className="text-base h-11"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="observacoes" className="text-base font-medium">Observações</Label>
            <Textarea
              id="observacoes"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Notas adicionais..."
              className="text-base min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label className="text-base font-medium">Data de Entrada</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "h-11 justify-start text-left font-normal text-base",
                      !dataEntrada && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dataEntrada ? format(dataEntrada, "dd/MM/yyyy", { locale: pt }) : "Selecionar"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dataEntrada}
                    onSelect={setDataEntrada}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="grid gap-2">
              <Label className="text-base font-medium">Data de Saída</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "h-11 justify-start text-left font-normal text-base",
                      !dataSaida && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dataSaida ? format(dataSaida, "dd/MM/yyyy", { locale: pt }) : "Selecionar"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dataSaida}
                    onSelect={setDataSaida}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex items-center space-x-3 pt-2">
            <Checkbox
              id="pagamento"
              checked={aPagar}
              onCheckedChange={(checked) => setAPagar(checked as boolean)}
              className="h-5 w-5"
            />
            <Label htmlFor="pagamento" className="text-base font-medium cursor-pointer">
              A pagar 20€
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="text-base h-11">
            Cancelar
          </Button>
          <Button onClick={handleSave} className="text-base h-11">
            {existingStudent ? 'Guardar Alterações' : 'Registar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
