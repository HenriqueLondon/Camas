import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Search, KeyRound, AlertTriangle, Users, Calendar } from 'lucide-react';
import type { ApiStudent, ApiAllocation, ApiPayment, ApiRoom, ApiBed } from '@/types';
import { extractBedLetter } from '@/utils/adapters';

const API_BASE = 'http://localhost:8080/api';

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

interface CheckedInStudent {
  student: ApiStudent;
  allocation: ApiAllocation;
  payment: ApiPayment | null;
  room: ApiRoom | null;
  bed: ApiBed | null;
  daysUntilEnd: number;
}

export function CheckOutView() {
  const { toast } = useToast();
  const [checkedInStudents, setCheckedInStudents] = useState<CheckedInStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<CheckedInStudent | null>(null);
  const [processing, setProcessing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [allocRes, studentsRes, paymentsRes, roomsRes, bedsRes] = await Promise.all([
        fetch(`${API_BASE}/api/allocation/active`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE}/api/students`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE}/api/payments`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE}/api/room/rooms`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE}/api/bed/beds`, { headers: getAuthHeaders() }),
      ]);

      const allocations: ApiAllocation[] = allocRes.ok ? await allocRes.json() : [];
      const students: ApiStudent[] = studentsRes.ok ? await studentsRes.json() : [];
      const payments: ApiPayment[] = paymentsRes.ok ? await paymentsRes.json() : [];
      const rooms: ApiRoom[] = roomsRes.ok ? await roomsRes.json() : [];
      const beds: ApiBed[] = bedsRes.ok ? await bedsRes.json() : [];

      const now = new Date();
      const result: CheckedInStudent[] = [];

      for (const alloc of allocations) {
        const student = students.find(s => s.id === alloc.studentId);
        if (!student) continue;

        const studentPayments = payments.filter(
          p => p.student?.id === student.id && p.chaveEntregue
        );

        if (studentPayments.length === 0) continue;

        const room = rooms.find(r => r.id === alloc.roomId) || null;
        const bed = beds.find(b => b.id === alloc.bedId) || null;
        const endDate = new Date(alloc.dataFim);
        const daysUntilEnd = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        result.push({
          student,
          allocation: alloc,
          payment: studentPayments[0],
          room,
          bed,
          daysUntilEnd,
        });
      }

      result.sort((a, b) => a.daysUntilEnd - b.daysUntilEnd);
      setCheckedInStudents(result);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast({
        title: 'Erro de conexao',
        description: 'Nao foi possivel carregar os dados.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredStudents = checkedInStudents.filter(item => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.student.nome.toLowerCase().includes(q) ||
      item.student.nif?.toLowerCase().includes(q) ||
      item.student.curso?.toLowerCase().includes(q) ||
      item.room?.numero?.toLowerCase().includes(q)
    );
  });

  const endingSoon = checkedInStudents.filter(s => s.daysUntilEnd <= 7 && s.daysUntilEnd >= 0);

  const handleCheckout = (item: CheckedInStudent) => {
    setSelectedStudent(item);
    setConfirmDialogOpen(true);
  };

  const confirmCheckout = async () => {
    if (!selectedStudent) return;
    setProcessing(true);

    try {
      const response = await fetch(
        `${API_BASE}/api/allocation/deactivate/${selectedStudent.allocation.id}`,
        { method: 'POST', headers: getAuthHeaders() }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Erro ao fazer check-out');
      }

      toast({
        title: 'Check-out realizado',
        description: `${selectedStudent.student.nome} - Chave devolvida e quarto libertado.`,
      });

      setConfirmDialogOpen(false);
      setSelectedStudent(null);
      await fetchData();
    } catch (error: any) {
      toast({
        title: 'Erro ao fazer check-out',
        description: error.message || 'Nao foi possivel completar o check-out.',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Check-out</h1>
        <p className="text-muted-foreground">
          Gestao de saida de formandos e devolucao de chaves
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{checkedInStudents.length}</p>
                <p className="text-sm text-muted-foreground">Alojados Atualmente</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-amber-500" />
              <div>
                <p className="text-2xl font-bold">{endingSoon.length}</p>
                <p className="text-sm text-muted-foreground">Terminam em 7 dias</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <KeyRound className="w-8 h-8 text-status-available" />
              <div>
                <p className="text-2xl font-bold">{checkedInStudents.filter(s => s.payment?.chaveEntregue).length}</p>
                <p className="text-sm text-muted-foreground">Chaves Entregues</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Warning for ending soon */}
      {endingSoon.length > 0 && (
        <Alert className="border-amber-300 bg-amber-50">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-sm text-amber-800">
            {endingSoon.length} formando(s) com curso a terminar nos proximos 7 dias.
          </AlertDescription>
        </Alert>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar por nome, NIF ou quarto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">A carregar...</div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Formandos Alojados ({filteredStudents.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Nome</TableHead>
                  <TableHead>Quarto</TableHead>
                  <TableHead>Cama</TableHead>
                  <TableHead>Curso</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Data Saida</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acao</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      Nenhum formando alojado encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStudents.map((item) => (
                    <TableRow key={item.allocation.id}>
                      <TableCell className="font-medium">{item.student.nome}</TableCell>
                      <TableCell>
                        <Badge variant="outline">Q{item.room?.numero || '?'}</Badge>
                      </TableCell>
                      <TableCell>
                        {item.bed ? extractBedLetter(item.bed.identificacao) : '-'}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{item.student.curso}</TableCell>
                      <TableCell>
                        <Badge variant={item.student.tipo_curso === 'LONGA' ? 'default' : 'secondary'}>
                          {item.student.tipo_curso === 'LONGA' ? 'Longa' : 'Curta'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {item.allocation.dataFim
                            ? new Date(item.allocation.dataFim).toLocaleDateString('pt-PT')
                            : '-'}
                        </div>
                      </TableCell>
                      <TableCell>
                        {item.daysUntilEnd <= 0 ? (
                          <Badge variant="destructive">Expirado</Badge>
                        ) : item.daysUntilEnd <= 7 ? (
                          <Badge className="bg-amber-500 text-white">{item.daysUntilEnd}d restantes</Badge>
                        ) : (
                          <Badge variant="outline" className="text-green-600 border-green-300">Ativo</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" onClick={() => handleCheckout(item)}>
                          <KeyRound className="w-4 h-4 mr-1" />
                          Check-out
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar Check-out</DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <p><span className="font-medium">Formando:</span> {selectedStudent.student.nome}</p>
                <p><span className="font-medium">Quarto:</span> {selectedStudent.room?.numero || '?'}</p>
                <p><span className="font-medium">Cama:</span> {selectedStudent.bed ? extractBedLetter(selectedStudent.bed.identificacao) : '-'}</p>
                <p><span className="font-medium">Curso:</span> {selectedStudent.student.curso}</p>
              </div>
              <Alert>
                <KeyRound className="h-4 w-4" />
                <AlertDescription>
                  Ao confirmar, a chave sera registada como devolvida e o quarto/cama sera libertado.
                </AlertDescription>
              </Alert>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDialogOpen(false)} disabled={processing}>
              Cancelar
            </Button>
            <Button onClick={confirmCheckout} disabled={processing}>
              {processing ? 'A processar...' : 'Confirmar Check-out'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
