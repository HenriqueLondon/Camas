import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  ApiAllocation,
  ApiStudent,
  ApiPayment,
  ApiRoom,
  ApiBed,
  RECEPTION_NOTE,
} from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Search,
  Loader2,
  RefreshCw,
  AlertCircle,
  Key,
  UserCheck,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// API helpers
// ---------------------------------------------------------------------------
const API_BASE = 'http://localhost:8080/api';

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// ---------------------------------------------------------------------------
// Internal enriched type that merges allocation + student + room/bed info
// ---------------------------------------------------------------------------
interface PendingCheckIn {
  allocation: ApiAllocation;
  student: ApiStudent;
  room: ApiRoom | null;
  bed: ApiBed | null;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export function CheckInView() {
  const { user } = useAuth();
  const { toast } = useToast();

  // Data state
  const [pendingList, setPendingList] = useState<PendingCheckIn[]>([]);
  const [rooms, setRooms] = useState<ApiRoom[]>([]);
  const [beds, setBeds] = useState<ApiBed[]>([]);

  // UI state
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<PendingCheckIn | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form fields inside the dialog
  const [telefone, setTelefone] = useState('');
  const [morada, setMorada] = useState('');
  const [nifAluno, setNifAluno] = useState('');
  const [nifFaturacao, setNifFaturacao] = useState('');
  const [nomeFaturacao, setNomeFaturacao] = useState('');
  const [moradaFaturacao, setMoradaFaturacao] = useState('');
  const [valorRecebido, setValorRecebido] = useState('');
  const [pagamentoConfirmado, setPagamentoConfirmado] = useState(false);
  const [chaveEntregue, setChaveEntregue] = useState(false);

  // ------------------------------------------------------------------
  // Fetch all data needed to build the pending check-in list
  // ------------------------------------------------------------------
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);

      // Fetch active allocations, rooms, beds and payments in parallel
      const [allocRes, roomsRes, bedsRes, paymentsRes] = await Promise.all([
        fetch(`${API_BASE}/allocation/active`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE}/rooms`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE}/beds`, { headers: getAuthHeaders() }),
        fetch(`${API_BASE}/payments`, { headers: getAuthHeaders() }),
      ]);

      if (!allocRes.ok) throw new Error(`Erro ao obter alocacoes (${allocRes.status})`);

      const allocations: ApiAllocation[] = await allocRes.json();
      const roomsData: ApiRoom[] = roomsRes.ok ? await roomsRes.json() : [];
      const bedsData: ApiBed[] = bedsRes.ok ? await bedsRes.json() : [];
      const paymentsData: ApiPayment[] = paymentsRes.ok ? await paymentsRes.json() : [];

      setRooms(roomsData);
      setBeds(bedsData);

      // Build a set of studentIds that already have a payment with chaveEntregue = true
      const checkedInStudentIds = new Set(
        paymentsData
          .filter((p) => p.chaveEntregue)
          .map((p) => p.student?.id)
          .filter(Boolean),
      );

      // For each allocation whose student is NOT yet checked in, fetch student data
      const pendingAllocations = allocations.filter(
        (a) => a.ativo && !checkedInStudentIds.has(a.studentId),
      );

      const enriched: PendingCheckIn[] = await Promise.all(
        pendingAllocations.map(async (alloc) => {
          let student: ApiStudent | null = null;
          try {
            const sRes = await fetch(`${API_BASE}/students/${alloc.studentId}`, {
              headers: getAuthHeaders(),
            });
            if (sRes.ok) student = await sRes.json();
          } catch {
            /* student fetch failed - skip gracefully */
          }

          const room = roomsData.find((r) => r.id === alloc.roomId) ?? null;
          const bed = bedsData.find((b) => b.id === alloc.bedId) ?? null;

          return {
            allocation: alloc,
            student: student ?? ({
              id: alloc.studentId,
              nome: 'Formando #' + alloc.studentId,
              nif: '',
              telefone: '',
              email: '',
              curso: '',
              check_in: alloc.dataInicio,
              check_out: alloc.dataFim,
              tipo_curso: 'CURTA' as const,
            }),
            room,
            bed,
          };
        }),
      );

      setPendingList(enriched);
    } catch (error: any) {
      console.error('Erro ao carregar dados de check-in:', error);
      toast({
        title: 'Erro de conexao',
        description:
          error.message || 'Nao foi possivel carregar os dados. Verifique se o servidor esta a correr.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
  };

  // ------------------------------------------------------------------
  // Filtering
  // ------------------------------------------------------------------
  const filtered = pendingList.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.student.nome.toLowerCase().includes(q) ||
      (item.student.nif && item.student.nif.includes(q))
    );
  });

  // ------------------------------------------------------------------
  // Open dialog for a specific allocation
  // ------------------------------------------------------------------
  const openCheckInDialog = (item: PendingCheckIn) => {
    setSelected(item);
    // Pre-fill with known data
    setTelefone(item.student.telefone || '');
    setMorada('');
    setNifAluno(item.student.nif || '');
    setNifFaturacao('');
    setNomeFaturacao('');
    setMoradaFaturacao('');
    setValorRecebido(item.student.tipo_curso === 'CURTA' ? '20' : '');
    setPagamentoConfirmado(false);
    setChaveEntregue(false);
    setDialogOpen(true);
  };

  // ------------------------------------------------------------------
  // Save check-in
  // ------------------------------------------------------------------
  const handleSave = async () => {
    if (!selected) return;

    const isCurta = selected.student.tipo_curso === 'CURTA';

    // Validation
    if (!chaveEntregue) {
      toast({
        title: 'Chave nao entregue',
        description: 'Confirme a entrega da chave antes de concluir o check-in.',
        variant: 'destructive',
      });
      return;
    }

    if (isCurta) {
      const valor = parseFloat(valorRecebido);
      if (isNaN(valor) || valor < 20) {
        toast({
          title: 'Valor insuficiente',
          description: 'O pagamento minimo para estadia curta e de 20 EUR.',
          variant: 'destructive',
        });
        return;
      }
      if (!pagamentoConfirmado) {
        toast({
          title: 'Pagamento nao confirmado',
          description: 'Confirme o pagamento antes de concluir o check-in.',
          variant: 'destructive',
        });
        return;
      }
    }

    setIsSaving(true);

    try {
      const currentUserId = localStorage.getItem('user_id');

      // 1. POST reception data
      const receptionBody = {
        studentId: selected.student.id,
        telefone: telefone || null,
        nifAluno: nifAluno || null,
        moradaAluno: morada || null,
        nifFaturacao: nifFaturacao || null,
        nomeFaturacao: nomeFaturacao || null,
        moradaFaturacao: moradaFaturacao || null,
      };

      const receptionRes = await fetch(`${API_BASE}/reception/createData`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(receptionBody),
      });

      if (!receptionRes.ok) {
        const errText = await receptionRes.text();
        throw new Error(errText || `Erro ao guardar dados de rececao (${receptionRes.status})`);
      }

      // 2. POST payment
      const paymentBody = {
        studentId: selected.student.id,
        recebidoPorId: currentUserId ? Number(currentUserId) : null,
        chaveEntregue,
        valor: isCurta ? parseFloat(valorRecebido) : 0,
        tipoCurso: selected.student.tipo_curso,
        pagamentoConfirmado: isCurta ? pagamentoConfirmado : true,
      };

      const paymentRes = await fetch(`${API_BASE}/payments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(paymentBody),
      });

      if (!paymentRes.ok) {
        const errText = await paymentRes.text();
        throw new Error(errText || `Erro ao registar pagamento (${paymentRes.status})`);
      }

      toast({
        title: 'Check-in concluido',
        description: `${selected.student.nome} - chave entregue com sucesso.`,
      });

      setDialogOpen(false);
      setSelected(null);
      await loadData();
    } catch (error: any) {
      console.error('Erro ao fazer check-in:', error);
      toast({
        title: 'Erro ao fazer check-in',
        description: error.message || 'Nao foi possivel concluir o check-in.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // ------------------------------------------------------------------
  // Render helpers
  // ------------------------------------------------------------------
  const getRoomLabel = (item: PendingCheckIn) => {
    if (item.room) return item.room.numero;
    return `#${item.allocation.roomId}`;
  };

  const getBedLabel = (item: PendingCheckIn) => {
    if (item.bed) return item.bed.identificacao;
    return `#${item.allocation.bedId}`;
  };

  const getStayBadge = (tipo: string) => {
    if (tipo === 'CURTA') {
      return <Badge variant="secondary">Curta</Badge>;
    }
    return <Badge variant="default">Longa</Badge>;
  };

  // ------------------------------------------------------------------
  // Loading state
  // ------------------------------------------------------------------
  if (isLoading && !isRefreshing) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-lg">A carregar check-ins pendentes...</span>
        <span className="text-sm text-muted-foreground">Conectando ao servidor...</span>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // Main render
  // ------------------------------------------------------------------
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Check-in</h1>
          <p className="text-muted-foreground">
            Entrega de chaves e registo de pagamento
            {pendingList.length > 0 && ` \u2022 ${pendingList.length} pendente(s)`}
          </p>
        </div>
        <Button
          onClick={handleRefresh}
          variant="outline"
          size="sm"
          disabled={isRefreshing}
          className="flex items-center gap-2"
        >
          {isRefreshing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          {isRefreshing ? 'Atualizando...' : 'Atualizar'}
        </Button>
      </div>

      {/* Reception note about minimum payment */}
      <Alert className="border-amber-300 bg-amber-50">
        <AlertCircle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-sm font-medium text-amber-800">
          {RECEPTION_NOTE}
        </AlertDescription>
      </Alert>

      {/* Search */}
      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar por nome ou NIF..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 pr-20"
        />
        {search && (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-12 top-1/2 -translate-y-1/2 h-7"
              onClick={() => setSearch('')}
            >
              Limpar
            </Button>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
              {filtered.length}
            </span>
          </>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
          <p className="text-sm text-blue-700 font-medium">Pendentes</p>
          <p className="text-2xl font-bold text-blue-900">{pendingList.length}</p>
        </div>
        <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
          <p className="text-sm text-amber-700 font-medium">Curta Duracao</p>
          <p className="text-2xl font-bold text-amber-900">
            {pendingList.filter((i) => i.student.tipo_curso === 'CURTA').length}
          </p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-100">
          <p className="text-sm text-green-700 font-medium">Longa Duracao</p>
          <p className="text-2xl font-bold text-green-900">
            {pendingList.filter((i) => i.student.tipo_curso === 'LONGA').length}
          </p>
        </div>
      </div>

      {/* Table */}
      {filtered.length > 0 ? (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Key className="w-5 h-5 text-primary" />
              Check-ins Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold">Formando</TableHead>
                    <TableHead className="font-semibold">Quarto</TableHead>
                    <TableHead className="font-semibold">Cama</TableHead>
                    <TableHead className="font-semibold">Curso</TableHead>
                    <TableHead className="font-semibold">Tipo Estadia</TableHead>
                    <TableHead className="font-semibold">Entrada</TableHead>
                    <TableHead className="font-semibold text-right">Acao</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((item, index) => (
                    <TableRow
                      key={item.allocation.id}
                      className="animate-fade-in hover:bg-muted/30 transition-colors"
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium">{item.student.nome}</p>
                          <p className="text-sm text-muted-foreground">{item.student.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-primary font-medium">Q{getRoomLabel(item)}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{getBedLabel(item)}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{item.student.curso}</TableCell>
                      <TableCell>{getStayBadge(item.student.tipo_curso)}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.allocation.dataInicio
                          ? new Date(item.allocation.dataInicio).toLocaleDateString('pt-PT')
                          : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" onClick={() => openCheckInDialog(item)}>
                          <UserCheck className="w-4 h-4 mr-2" />
                          Fazer Check-in
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : pendingList.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-muted/20">
          <UserCheck className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-lg font-medium">Nenhum check-in pendente</p>
          <p className="text-muted-foreground mt-2">
            Todos os formandos com alocacao ativa ja receberam a chave.
          </p>
        </div>
      ) : (
        <div className="text-center py-12 border rounded-lg bg-muted/20">
          <p className="text-lg font-medium">Nenhum resultado</p>
          <p className="text-muted-foreground mt-2">
            Nao foram encontrados resultados para "{search}"
          </p>
          <Button variant="outline" className="mt-4" onClick={() => setSearch('')}>
            Limpar pesquisa
          </Button>
        </div>
      )}

      {/* =============================================================== */}
      {/* Check-in Dialog                                                  */}
      {/* =============================================================== */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCheck className="w-5 h-5" />
              Fazer Check-in
            </DialogTitle>
          </DialogHeader>

          {selected && (
            <div className="space-y-6">
              {/* Student info (read-only) */}
              <Card className="bg-muted/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Dados do Formando
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm">
                  <p>
                    <span className="font-medium">Nome:</span> {selected.student.nome}
                  </p>
                  <p>
                    <span className="font-medium">Email:</span> {selected.student.email}
                  </p>
                  <p>
                    <span className="font-medium">Curso:</span> {selected.student.curso}
                  </p>
                  <p>
                    <span className="font-medium">Quarto:</span> Q{getRoomLabel(selected)} - Cama{' '}
                    {getBedLabel(selected)}
                  </p>
                  <p>
                    <span className="font-medium">Tipo Estadia:</span>{' '}
                    {selected.student.tipo_curso === 'CURTA' ? 'Curta' : 'Longa'}
                  </p>
                  <p>
                    <span className="font-medium">Periodo:</span>{' '}
                    {selected.allocation.dataInicio
                      ? new Date(selected.allocation.dataInicio).toLocaleDateString('pt-PT')
                      : '-'}{' '}
                    a{' '}
                    {selected.allocation.dataFim
                      ? new Date(selected.allocation.dataFim).toLocaleDateString('pt-PT')
                      : '-'}
                  </p>
                </CardContent>
              </Card>

              {/* Dados do Aluno (editable) */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground">Dados de Contacto</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="telefone">Telefone</Label>
                    <Input
                      id="telefone"
                      placeholder="Telefone do formando"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nifAluno">NIF do Aluno</Label>
                    <Input
                      id="nifAluno"
                      placeholder="Contribuinte"
                      value={nifAluno}
                      onChange={(e) => setNifAluno(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="morada">Morada</Label>
                  <Input
                    id="morada"
                    placeholder="Morada do formando"
                    value={morada}
                    onChange={(e) => setMorada(e.target.value)}
                  />
                </div>
              </div>

              {/* Dados de Faturacao (optional) */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Dados de Faturacao{' '}
                  <span className="text-muted-foreground font-normal">(opcional)</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nifFaturacao">NIF Faturacao</Label>
                    <Input
                      id="nifFaturacao"
                      placeholder="NIF para faturacao"
                      value={nifFaturacao}
                      onChange={(e) => setNifFaturacao(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nomeFaturacao">Nome Faturacao</Label>
                    <Input
                      id="nomeFaturacao"
                      placeholder="Nome para faturacao"
                      value={nomeFaturacao}
                      onChange={(e) => setNomeFaturacao(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="moradaFaturacao">Morada Faturacao</Label>
                  <Input
                    id="moradaFaturacao"
                    placeholder="Morada para faturacao"
                    value={moradaFaturacao}
                    onChange={(e) => setMoradaFaturacao(e.target.value)}
                  />
                </div>
              </div>

              {/* Payment section for CURTA */}
              {selected.student.tipo_curso === 'CURTA' && (
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-foreground">Pagamento</h3>
                  <Alert className="border-amber-300 bg-amber-50">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-sm text-amber-800">
                      Pagamento minimo de 20 EUR para estadia curta (4 noites = 20 EUR, depois +5
                      EUR/noite).
                    </AlertDescription>
                  </Alert>
                  <div className="space-y-2">
                    <Label htmlFor="valorRecebido">Valor Recebido (EUR)</Label>
                    <Input
                      id="valorRecebido"
                      type="number"
                      min="20"
                      step="5"
                      placeholder="Minimo 20 EUR"
                      value={valorRecebido}
                      onChange={(e) => setValorRecebido(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="pagamentoConfirmado"
                      checked={pagamentoConfirmado}
                      onCheckedChange={(checked) =>
                        setPagamentoConfirmado(checked === true)
                      }
                    />
                    <Label htmlFor="pagamentoConfirmado" className="cursor-pointer">
                      Pagamento confirmado
                    </Label>
                  </div>
                </div>
              )}

              {/* Key delivery */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground">Entrega de Chave</h3>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="chaveEntregue"
                    checked={chaveEntregue}
                    onCheckedChange={(checked) => setChaveEntregue(checked === true)}
                  />
                  <Label htmlFor="chaveEntregue" className="cursor-pointer">
                    Chave entregue ao formando
                  </Label>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  A guardar...
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4 mr-2" />
                  Confirmar Check-in
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
