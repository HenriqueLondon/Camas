import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, Calendar } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { allocationApi, studentApi, roomApi, bedApi, paymentApi } from '@/api';
import { ApiAllocation, ApiStudent, ApiRoom, ApiBed, ApiPayment, HistoryRecord } from '@/types';
import { adaptAllocationToHistory } from '@/utils/adapters';

export function HistoryView() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [inactiveAllocations, setInactiveAllocations] = useState<ApiAllocation[]>([]);
  const [students, setStudents] = useState<ApiStudent[]>([]);
  const [rooms, setRooms] = useState<ApiRoom[]>([]);
  const [beds, setBeds] = useState<ApiBed[]>([]);
  const [payments, setPayments] = useState<ApiPayment[]>([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [allocData, studentsData, roomsData, bedsData, paymentsData] = await Promise.all([
        allocationApi.getInactive(),
        studentApi.getAll(),
        roomApi.getAll(),
        bedApi.getAll(),
        paymentApi.getAll(),
      ]);
      setInactiveAllocations(allocData);
      setStudents(studentsData);
      setRooms(roomsData);
      setBeds(bedsData);
      setPayments(paymentsData);
    } catch (error: any) {
      console.error('Erro ao carregar historico:', error);
      toast({
        title: 'Erro',
        description: 'Nao foi possivel carregar o historico.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const historyRecords: HistoryRecord[] = useMemo(() => {
    return inactiveAllocations.map(alloc => {
      const student = students.find(s => s.id === alloc.studentId);
      const room = rooms.find(r => r.id === alloc.roomId);
      const bed = beds.find(b => b.id === alloc.bedId);
      const payment = payments.find(p => p.student?.id === alloc.studentId);
      return adaptAllocationToHistory(alloc, student, room, bed, payment);
    });
  }, [inactiveAllocations, students, rooms, beds, payments]);

  const filteredRecords = useMemo(() => {
    if (!search.trim()) return historyRecords;
    const query = search.toLowerCase();
    return historyRecords.filter(r =>
      r.student_nome.toLowerCase().includes(query) ||
      r.quarto_numero.includes(query) ||
      r.data_entrada.includes(query) ||
      r.data_saida.includes(query)
    );
  }, [historyRecords, search]);

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">A carregar historico...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Historico</h1>
        <p className="text-muted-foreground">
          Registo de estadias anteriores
        </p>
      </div>

      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar historico..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Formando</TableHead>
              <TableHead className="font-semibold">Quarto</TableHead>
              <TableHead className="font-semibold">Cama</TableHead>
              <TableHead className="font-semibold">Tipo Estadia</TableHead>
              <TableHead className="font-semibold">Entrada</TableHead>
              <TableHead className="font-semibold">Saida</TableHead>
              <TableHead className="font-semibold">Valor Pago</TableHead>
              <TableHead className="font-semibold text-center">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRecords.map((record, index) => (
              <TableRow
                key={record.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <TableCell className="font-medium">{record.student_nome}</TableCell>
                <TableCell>
                  <span className="text-primary font-medium">Q{record.quarto_numero}</span>
                </TableCell>
                <TableCell>{record.cama_id}</TableCell>
                <TableCell>
                  <Badge variant={record.tipo_estadia === 'Longa' ? 'default' : 'secondary'}>
                    {record.tipo_estadia}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {record.data_entrada ? new Date(record.data_entrada).toLocaleDateString('pt-PT') : '-'}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {record.data_saida ? new Date(record.data_saida).toLocaleDateString('pt-PT') : '-'}
                  </div>
                </TableCell>
                <TableCell className="font-semibold">
                  {record.valor_pago.toFixed(2)} EUR
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="default" className="bg-status-available">Concluido</Badge>
                </TableCell>
              </TableRow>
            ))}
            {filteredRecords.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  Nenhum registo encontrado
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
