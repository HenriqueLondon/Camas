import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CalendarIcon, Users } from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Room, Student, Gender, StayType, BedId, ApiRoom, ApiBed, ApiAllocation } from '@/types';
import { extractBedLetter } from '@/utils/adapters';
import { useToast } from '@/hooks/use-toast';

interface AdminRegistrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rooms: Room[];
  students: Student[];
  existingStudent?: Student | null;
  onSave: (data: Partial<Student>) => void;
  apiRooms?: ApiRoom[];
  apiBeds?: ApiBed[];
  apiAllocations?: ApiAllocation[];
}

export function AdminRegistrationModal({
  open,
  onOpenChange,
  rooms,
  students,
  existingStudent,
  onSave,
  apiRooms = [],
  apiBeds = [],
  apiAllocations = [],
}: AdminRegistrationModalProps) {
  const { toast } = useToast();

  const [nome, setNome] = useState('');
  const [genero, setGenero] = useState<Gender>('M');
  const [email, setEmail] = useState('');
  const [codigoCurso, setCodigoCurso] = useState('');
  const [tipoEstadia, setTipoEstadia] = useState<StayType>('Curta');
  const [valor, setValor] = useState(20);
  const [quartoId, setQuartoId] = useState<string>('');
  const [camaId, setCamaId] = useState<BedId | ''>('');
  const [dataEntrada, setDataEntrada] = useState<Date | undefined>(undefined);
  const [dataSaida, setDataSaida] = useState<Date | undefined>(undefined);
  const [contribuinte, setContribuinte] = useState('');
  const [telefone, setTelefone] = useState('');
  const [morada, setMorada] = useState('');
  const [observacoes, setObservacoes] = useState('');

  const [selectedRoomDbId, setSelectedRoomDbId] = useState<number | null>(null);
  const [selectedBedDbId, setSelectedBedDbId] = useState<number | null>(null);

  useEffect(() => {
    if (open) {
      if (existingStudent) {
        setNome(existingStudent.nome);
        setGenero(existingStudent.genero);
        setEmail(existingStudent.email);
        setCodigoCurso(existingStudent.codigo_curso);
        setTipoEstadia(existingStudent.tipo_estadia);
        setValor(existingStudent.valor);
        setQuartoId(existingStudent.quarto_id || '');
        setCamaId(existingStudent.cama_id || '');
        setDataEntrada(existingStudent.data_entrada ? new Date(existingStudent.data_entrada) : undefined);
        setDataSaida(existingStudent.data_saida ? new Date(existingStudent.data_saida) : undefined);
        setContribuinte(existingStudent.contribuinte || '');
        setTelefone(existingStudent.telefone || '');
        setMorada(existingStudent.morada || '');
        setObservacoes(existingStudent.observacoes || '');
        setSelectedRoomDbId(existingStudent.room_db_id || null);
        setSelectedBedDbId(existingStudent.bed_db_id || null);
      } else {
        resetForm();
      }
    }
  }, [open, existingStudent]);

  const resetForm = () => {
    setNome('');
    setGenero('M');
    setEmail('');
    setCodigoCurso('');
    setTipoEstadia('Curta');
    setValor(20);
    setQuartoId('');
    setCamaId('');
    setDataEntrada(undefined);
    setDataSaida(undefined);
    setContribuinte('');
    setTelefone('');
    setMorada('');
    setObservacoes('');
    setSelectedRoomDbId(null);
    setSelectedBedDbId(null);
  };

  const getRoomOccupancy = (room: Room): { occupied: number; total: number } => {
    const apiRoom = apiRooms.find(r => String(r.id) === room.id);
    if (!apiRoom) {
      return { occupied: students.filter(s => s.quarto_id === room.id && !s.checkout).length, total: 3 };
    }
    return { occupied: apiAllocations.filter(a => a.roomId === apiRoom.id && a.ativo).length, total: 3 };
  };

  const availableRooms = rooms.filter(room => {
    if (room.estado === 'Indisponivel' || room.estado === 'Manutencao') return false;
    const roomGender = room.tipo === 'Feminino' ? 'F' : 'M';
    return roomGender === genero;
  });

  const getAvailableBedsForRoom = (): { id: BedId; dbId: number }[] => {
    if (!selectedRoomDbId) return [];
    const roomBeds = apiBeds.filter(b => b.roomId === selectedRoomDbId && !b.ocupada);
    return roomBeds.map(b => ({
      id: extractBedLetter(b.identificacao),
      dbId: b.id,
    }));
  };

  const availableBeds = getAvailableBedsForRoom();

  useEffect(() => {
    setValor(tipoEstadia === 'Longa' ? 0 : 20);
  }, [tipoEstadia]);

  useEffect(() => {
    setQuartoId('');
    setCamaId('');
    setSelectedRoomDbId(null);
    setSelectedBedDbId(null);
  }, [genero]);

  useEffect(() => {
    if (!existingStudent || existingStudent.quarto_id !== quartoId) {
      setCamaId('');
      setSelectedBedDbId(null);
    }
  }, [quartoId]);

  const handleRoomSelect = (frontendRoomId: string) => {
    setQuartoId(frontendRoomId);
    const apiRoom = apiRooms.find(r => String(r.id) === frontendRoomId);
    setSelectedRoomDbId(apiRoom?.id || null);
  };

  const handleBedSelect = (bedLetter: string) => {
    setCamaId(bedLetter as BedId);
    const bed = availableBeds.find(b => b.id === bedLetter);
    setSelectedBedDbId(bed?.dbId || null);
  };

  const handleSave = () => {
    if (!nome.trim()) { toast({ title: 'Erro', description: 'Nome e obrigatorio', variant: 'destructive' }); return; }
    if (!email.trim()) { toast({ title: 'Erro', description: 'Email e obrigatorio', variant: 'destructive' }); return; }
    if (!codigoCurso.trim()) { toast({ title: 'Erro', description: 'Codigo do curso e obrigatorio', variant: 'destructive' }); return; }
    if (!contribuinte.trim()) { toast({ title: 'Erro', description: 'NIF e obrigatorio', variant: 'destructive' }); return; }
    if (contribuinte.trim().length !== 9) { toast({ title: 'Erro', description: 'NIF deve ter 9 digitos', variant: 'destructive' }); return; }
    if (!dataEntrada) { toast({ title: 'Erro', description: 'Data de entrada e obrigatoria', variant: 'destructive' }); return; }
    if (!dataSaida) { toast({ title: 'Erro', description: 'Data de saida e obrigatoria', variant: 'destructive' }); return; }
    if (dataSaida <= dataEntrada) { toast({ title: 'Erro', description: 'Data de saida deve ser posterior a entrada', variant: 'destructive' }); return; }
    if (!quartoId) { toast({ title: 'Erro', description: 'Quarto e obrigatorio', variant: 'destructive' }); return; }
    if (!camaId) { toast({ title: 'Erro', description: 'Cama e obrigatoria', variant: 'destructive' }); return; }

    const studentData: Partial<Student> = {
      id: existingStudent?.id || `student-${Date.now()}`,
      nome, genero, email,
      codigo_curso: codigoCurso,
      tipo_estadia: tipoEstadia,
      valor,
      quarto_id: quartoId,
      cama_id: camaId as BedId,
      data_entrada: dataEntrada.toISOString().split('T')[0],
      data_saida: dataSaida.toISOString().split('T')[0],
      contribuinte,
      telefone: telefone || undefined,
      morada: morada || undefined,
      observacoes,
      checkin: existingStudent?.checkin || false,
      checkout: existingStudent?.checkout || false,
      chave_entregue: existingStudent?.chave_entregue || false,
      pagamento_confirmado: tipoEstadia === 'Longa' ? true : (existingStudent?.pagamento_confirmado || false),
      payment_status: tipoEstadia === 'Longa' ? 'Pago' : (existingStudent?.payment_status || 'Pendente'),
      room_db_id: selectedRoomDbId || undefined,
      bed_db_id: selectedBedDbId || undefined,
    };

    onSave(studentData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {existingStudent ? 'Editar Aluno' : 'Registar Novo Aluno'}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-5 py-4">
          <div className="grid gap-2">
            <Label htmlFor="nome" className="text-base font-medium">Nome *</Label>
            <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo do aluno" className="text-base h-11" />
          </div>

          <div className="grid gap-2">
            <Label className="text-base font-medium">Genero *</Label>
            <RadioGroup value={genero} onValueChange={(v) => setGenero(v as Gender)} className="flex gap-6">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="M" id="male" />
                <Label htmlFor="male" className="text-base cursor-pointer">Masculino</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="F" id="female" />
                <Label htmlFor="female" className="text-base cursor-pointer">Feminino</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="email" className="text-base font-medium">Email *</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@exemplo.pt" className="text-base h-11" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="contribuinte" className="text-base font-medium">NIF (Contribuinte) *</Label>
            <Input id="contribuinte" value={contribuinte} onChange={(e) => setContribuinte(e.target.value.replace(/\D/g, '').slice(0, 9))} placeholder="Ex: 123456789" className="text-base h-11" maxLength={9} />
            <p className="text-sm text-muted-foreground">Obrigatorio para pesquisa na rececao</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="curso" className="text-base font-medium">Curso / Codigo *</Label>
            <Input id="curso" value={codigoCurso} onChange={(e) => setCodigoCurso(e.target.value)} placeholder="Ex: INF-2024-001" className="text-base h-11" />
          </div>

          <div className="grid gap-2">
            <Label className="text-base font-medium">Tipo de Duracao *</Label>
            <RadioGroup value={tipoEstadia} onValueChange={(v) => setTipoEstadia(v as StayType)} className="flex gap-6">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Curta" id="curta" />
                <Label htmlFor="curta" className="text-base cursor-pointer">Curta Duracao</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Longa" id="longa" />
                <Label htmlFor="longa" className="text-base cursor-pointer">Longa Duracao</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label className="text-base font-medium">Data de Entrada *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("h-11 justify-start text-left font-normal text-base", !dataEntrada && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dataEntrada ? format(dataEntrada, "dd/MM/yyyy", { locale: pt }) : "Selecionar"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={dataEntrada} onSelect={setDataEntrada} initialFocus className="pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>
            <div className="grid gap-2">
              <Label className="text-base font-medium">Data de Saida *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("h-11 justify-start text-left font-normal text-base", !dataSaida && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dataSaida ? format(dataSaida, "dd/MM/yyyy", { locale: pt }) : "Selecionar"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={dataSaida} onSelect={setDataSaida} initialFocus className="pointer-events-auto" />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="valor" className="text-base font-medium">Valor (EUR) *</Label>
            <Input id="valor" type="number" value={valor} onChange={(e) => setValor(Number(e.target.value))} placeholder="0" className="text-base h-11" disabled={tipoEstadia === 'Longa'} />
            {tipoEstadia === 'Longa' && <p className="text-sm text-muted-foreground">Longa duracao nao paga alojamento</p>}
          </div>

          <div className="grid gap-2">
            <Label className="text-base font-medium">Quarto *</Label>
            <Select value={quartoId} onValueChange={handleRoomSelect}>
              <SelectTrigger className="h-11 text-base">
                <SelectValue placeholder="Selecionar quarto" />
              </SelectTrigger>
              <SelectContent className="z-[200] max-h-60 overflow-y-auto">
                {availableRooms.length === 0 ? (
                  <div className="py-2 px-3 text-sm text-muted-foreground">Nenhum quarto disponivel</div>
                ) : (
                  availableRooms.map((room) => {
                    const occupancy = getRoomOccupancy(room);
                    const isFull = occupancy.occupied >= occupancy.total;
                    return (
                      <SelectItem key={room.id} value={room.id} disabled={isFull} className={cn(isFull && "opacity-50")}>
                        <div className="flex items-center gap-2">
                          <span>Quarto {room.numero} ({room.tipo})</span>
                          <span className={cn(
                            "text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1",
                            occupancy.occupied === 0 && "bg-green-100 text-green-700",
                            occupancy.occupied > 0 && occupancy.occupied < occupancy.total && "bg-amber-100 text-amber-700",
                            occupancy.occupied >= occupancy.total && "bg-red-100 text-red-700"
                          )}>
                            <Users className="w-3 h-3" />
                            {occupancy.occupied}/{occupancy.total}
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label className="text-base font-medium">Cama *</Label>
            <Select value={camaId} onValueChange={handleBedSelect} disabled={!quartoId}>
              <SelectTrigger className="h-11 text-base">
                <SelectValue placeholder={quartoId ? "Selecionar cama" : "Selecione primeiro o quarto"} />
              </SelectTrigger>
              <SelectContent className="z-[200]">
                {availableBeds.length === 0 ? (
                  <div className="py-2 px-3 text-sm text-muted-foreground">Nenhuma cama disponivel</div>
                ) : (
                  availableBeds.map((bed) => (
                    <SelectItem key={bed.id} value={bed.id}>Cama {bed.id}</SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="border-t pt-4 mt-2">
            <p className="text-sm text-muted-foreground mb-4">Campos opcionais (se nao preenchidos, serao obrigatorios na rececao)</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="telefone" className="text-base font-medium">Telefone</Label>
            <Input id="telefone" value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="Ex: 912 345 678" className="text-base h-11" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="morada" className="text-base font-medium">Morada</Label>
            <Input id="morada" value={morada} onChange={(e) => setMorada(e.target.value)} placeholder="Morada completa do aluno" className="text-base h-11" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="observacoes" className="text-base font-medium">Observacoes</Label>
            <Textarea id="observacoes" value={observacoes} onChange={(e) => setObservacoes(e.target.value)} placeholder="Notas adicionais..." className="text-base min-h-[80px]" />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="text-base h-11">Cancelar</Button>
          <Button onClick={handleSave} className="text-base h-11">{existingStudent ? 'Guardar Alteracoes' : 'Registar'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
