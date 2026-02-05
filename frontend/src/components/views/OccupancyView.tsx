import { useState, useMemo, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Room, Student, PERMISSIONS, GeneralNotes, RECEPTION_NOTE, ApiRoom, ApiBed, ApiAllocation, ApiPayment, ApiStudent, ApiReceptionData } from '@/types';
import { adaptApiRoom, adaptApiStudent } from '@/utils/adapters';
import { roomApi, bedApi, allocationApi, paymentApi, studentApi, receptionApi } from '@/api';
import { OccupancyTable } from '@/components/occupancy/OccupancyTable';
import { AdminRegistrationModal } from '@/components/occupancy/AdminRegistrationModal';
import { ReceptionFormModal } from '@/components/occupancy/ReceptionFormModal';
import { StudentDetailsModal } from '@/components/occupancy/StudentDetailsModal';
import { PaymentModal } from '@/components/occupancy/PaymentModal';
import { GlobalSearch, SearchField } from '@/components/search/GlobalSearch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Save, Calendar, AlertCircle, UserPlus } from 'lucide-react';
import { generateReceipt } from '@/utils/pdfGenerator';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';

export function OccupancyView() {
  const { user } = useAuth();
  const { toast } = useToast();

  // Raw API data
  const [apiRooms, setApiRooms] = useState<ApiRoom[]>([]);
  const [apiBeds, setApiBeds] = useState<ApiBed[]>([]);
  const [apiAllocations, setApiAllocations] = useState<ApiAllocation[]>([]);
  const [apiPayments, setApiPayments] = useState<ApiPayment[]>([]);
  const [apiStudents, setApiStudents] = useState<ApiStudent[]>([]);
  const [apiReceptionData, setApiReceptionData] = useState<ApiReceptionData[]>([]);

  const [generalNotes, setGeneralNotes] = useState<GeneralNotes>({ content: '', lastUpdated: new Date().toISOString() });
  const [activeTab, setActiveTab] = useState('occupancy');
  const [loading, setLoading] = useState(true);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState<SearchField>('all');

  // Modal states
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [receptionModalOpen, setReceptionModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'ADMINISTRACAO';
  const isReception = user?.role === 'RECECAO';

  const canManageNotes = user?.role ? PERMISSIONS.canManageNotes(user.role) : false;

  // Fetch all data from API
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [roomsData, bedsData, allocData, paymentsData, studentsData] = await Promise.all([
        roomApi.getAll(),
        bedApi.getAll(),
        allocationApi.getActive(),
        paymentApi.getAll(),
        studentApi.getAll(),
      ]);

      let receptionData: ApiReceptionData[] = [];
      try {
        receptionData = await receptionApi.getAll();
      } catch {
        // No reception data yet
      }

      setApiRooms(roomsData);
      setApiBeds(bedsData);
      setApiAllocations(allocData);
      setApiPayments(paymentsData);
      setApiStudents(studentsData);
      setApiReceptionData(receptionData);
    } catch (error: any) {
      console.error('Erro ao carregar dados:', error);
      toast({
        title: 'Erro de conexao',
        description: 'Nao foi possivel carregar os dados do servidor.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Build frontend Room objects from API data
  const rooms: Room[] = useMemo(() => {
    return apiRooms.map(r => adaptApiRoom(r, apiBeds, apiAllocations, apiStudents));
  }, [apiRooms, apiBeds, apiAllocations, apiStudents]);

  // Build frontend Student objects
  const students: Student[] = useMemo(() => {
    return apiStudents.map(s => {
      const allocation = apiAllocations.find(a => a.studentId === s.id && a.ativo) || null;
      const payment = apiPayments.find(p => p.student?.id === s.id) || null;
      const reception = apiReceptionData.find(r => r.studentId === s.id) || null;
      return adaptApiStudent(s, allocation, payment, reception, apiRooms, apiBeds);
    });
  }, [apiStudents, apiAllocations, apiPayments, apiReceptionData, apiRooms, apiBeds]);

  // Only students with active allocations (housed)
  const allocatedStudents = useMemo(() => {
    return students.filter(s => s.quarto_id !== null);
  }, [students]);

  const femaleRooms = useMemo(() => rooms.filter(r => r.tipo === 'Feminino').sort((a, b) => a.numero - b.numero), [rooms]);
  const maleRooms = useMemo(() => rooms.filter(r => r.tipo === 'Masculino').sort((a, b) => a.numero - b.numero), [rooms]);

  // Filter students based on search
  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return allocatedStudents;
    const query = searchQuery.toLowerCase();
    return allocatedStudents.filter(student => {
      switch (searchField) {
        case 'nome':
          return student.nome.toLowerCase().includes(query);
        case 'curso':
          return student.codigo_curso.toLowerCase().includes(query);
        case 'data':
          return student.data_entrada.includes(query) || student.data_saida.includes(query);
        case 'contribuinte':
          return student.contribuinte?.toLowerCase().includes(query);
        case 'all':
        default:
          return (
            student.nome.toLowerCase().includes(query) ||
            student.codigo_curso.toLowerCase().includes(query) ||
            student.data_entrada.includes(query) ||
            student.data_saida.includes(query) ||
            student.contribuinte?.toLowerCase().includes(query) ||
            student.email.toLowerCase().includes(query)
          );
      }
    });
  }, [allocatedStudents, searchQuery, searchField]);

  const handleSearch = (query: string, field: SearchField) => {
    setSearchQuery(query);
    setSearchField(field);
  };

  const handleRegister = (room: Room) => {
    setSelectedRoom(room);
    setEditingStudent(null);
    setAdminModalOpen(true);
  };

  const handleEdit = (student: Student, room: Room) => {
    setSelectedRoom(room);
    setEditingStudent(student);
    if (isAdmin) {
      setAdminModalOpen(true);
    } else if (isReception) {
      setSelectedStudent(student);
      setReceptionModalOpen(true);
    }
  };

  const handlePayment = (student: Student) => {
    setSelectedStudent(student);
    setPaymentModalOpen(true);
  };

  const handleDetails = (student: Student, room: Room) => {
    setSelectedStudent(student);
    setSelectedRoom(room);
    setDetailsModalOpen(true);
  };

  const handleCheckin = (student: Student) => {
    setSelectedStudent(student);
    setReceptionModalOpen(true);
  };

  // Save student via API + create allocation
  const handleSaveStudent = async (data: Partial<Student>) => {
    const toLocalDateTime = (date: string | null | undefined) => {
      if (!date) return null;
      return date.includes('T') ? date : `${date}T00:00:00`;
    };

    const apiData = {
      nome: data.nome,
      nif: data.contribuinte || '000000000',
      telefone: data.telefone || '000000000',
      email: data.email || '',
      curso: data.codigo_curso || '',
      check_in: toLocalDateTime(data.data_entrada),
      check_out: toLocalDateTime(data.data_saida),
      tipo_curso: data.tipo_estadia === 'Longa' ? 'LONGA' : 'CURTA',
      observacoes: data.observacoes || '',
    };

    try {
      let savedStudentId: number;

      if (editingStudent) {
        const updated = await studentApi.update(parseInt(editingStudent.id), apiData as any);
        savedStudentId = updated.id;
        toast({ title: 'Aluno atualizado', description: `${data.nome}` });
      } else {
        const created = await studentApi.create(apiData as any);
        savedStudentId = created.id;

        // Create allocation if room and bed are selected
        if (data.room_db_id && data.bed_db_id) {
          const userId = user?.id ? parseInt(user.id) : 1;
          await allocationApi.create({
            studentId: savedStudentId,
            roomId: data.room_db_id,
            bedId: data.bed_db_id,
            criadoPor: userId,
            dataInicio: data.data_entrada ? `${data.data_entrada}T00:00:00` : new Date().toISOString(),
            dataFim: data.data_saida ? `${data.data_saida}T00:00:00` : new Date().toISOString(),
          });
        }

        toast({ title: 'Aluno registado', description: `${data.nome}` });
      }

      await fetchData();
    } catch (error: any) {
      console.error('Erro ao guardar formando:', error);
      toast({
        title: 'Erro ao guardar',
        description: error.message || 'Nao foi possivel guardar o formando.',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateStudent = () => {
    fetchData();
  };

  const handleMarkAsPaid = async (student: Student) => {
    if (student.payment_id) {
      try {
        await paymentApi.confirm(student.payment_id);
        toast({ title: 'Pagamento confirmado', description: `Pagamento de ${student.nome} confirmado.` });
        await fetchData();
      } catch (error: any) {
        toast({ title: 'Erro', description: error.message, variant: 'destructive' });
      }
    }
  };

  const handleGenerateReceipt = (student: Student) => {
    const room = rooms.find(r => r.id === student.quarto_id);
    generateReceipt({
      studentName: student.nome,
      studentNif: student.contribuinte || '',
      roomNumber: room ? String(room.numero) : '',
      bedId: student.cama_id || '',
      course: student.codigo_curso,
      stayType: student.tipo_estadia,
      checkInDate: student.data_entrada,
      checkOutDate: student.data_saida,
      amount: student.valor,
      paymentDate: new Date().toLocaleDateString('pt-PT'),
      receivedBy: user?.name || '',
      billingName: student.faturacao_nome,
      billingNif: student.faturacao_nif,
      billingAddress: student.faturacao_morada,
    });
  };

  const handleSaveNotes = () => {
    setGeneralNotes({
      ...generalNotes,
      lastUpdated: new Date().toISOString(),
    });
    toast({ title: 'Notas guardadas', description: 'As notas foram atualizadas com sucesso.' });
  };

  const pendingPayments = filteredStudents.filter(s => s.payment_status === 'Pendente');
  const pendingCheckin = allocatedStudents.filter(s => !s.checkin && !s.checkout);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestao de Ocupacao</h1>
          <p className="text-muted-foreground flex items-center gap-2 mt-1">
            <Calendar className="w-4 h-4" />
            Ultima atualizacao: {format(new Date(generalNotes.lastUpdated), "dd/MM/yyyy 'as' HH:mm", { locale: pt })}
          </p>
        </div>

        <div className="flex gap-2 flex-wrap">
          {/* Botão Novo Aluno Comentado via JSX */}
          {/* {isAdmin && (
            <Button onClick={() => { setEditingStudent(null); setSelectedRoom(null); setAdminModalOpen(true); }}>
              <UserPlus className="w-4 h-4 mr-2" />
                Novo Aluno
            </Button>
          )} */}
        </div>
      </div>

      {isReception && (
        <Alert className="border-status-cleaning bg-status-cleaning/10">
          <AlertCircle className="h-4 w-4 text-status-cleaning" />
          <AlertDescription className="text-sm font-medium">
            {RECEPTION_NOTE}
          </AlertDescription>
        </Alert>
      )}

      <GlobalSearch
        onSearch={handleSearch}
        placeholder="Pesquisar por nome, curso, data ou contribuinte..."
      />

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">A carregar dados...</div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-12">
            <TabsTrigger value="occupancy" className="text-base">Ocupacao</TabsTrigger>
            <TabsTrigger value="payments" className="text-base">Pagamentos</TabsTrigger>
            <TabsTrigger value="notes" className="text-base">Notas</TabsTrigger>
          </TabsList>

          <TabsContent value="occupancy" className="space-y-6 mt-6">
            {isReception && pendingCheckin.length > 0 && (
              <Card className="border-primary/30 bg-primary/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-primary" />
                    Check-ins Pendentes ({pendingCheckin.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {pendingCheckin.map(student => {
                      const room = rooms.find(r => r.id === student.quarto_id);
                      return (
                        <div
                          key={student.id}
                          className="flex items-center justify-between p-3 border rounded-lg bg-background"
                        >
                          <div>
                            <p className="font-medium">{student.nome}</p>
                            <p className="text-sm text-muted-foreground">
                              {student.codigo_curso} - Quarto {room?.numero || '?'} - Cama {student.cama_id}
                            </p>
                          </div>
                          <Button onClick={() => handleCheckin(student)}>
                            Fazer Check-in
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Female Wing */}
            <Card className="border-pink-200 bg-pink-50/30">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-pink-500" />
                  Ala Feminina
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <OccupancyTable
                  rooms={femaleRooms}
                  students={filteredStudents}
                  userRole={user?.role || 'RECECAO'}
                  onRegister={handleRegister}
                  onEdit={handleEdit}
                  onPayment={handlePayment}
                  onDetails={handleDetails}
                />
              </CardContent>
            </Card>

            {/* Male Wing */}
            <Card className="border-blue-200 bg-blue-50/30">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-500" />
                  Ala Masculina
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <OccupancyTable
                  rooms={maleRooms}
                  students={filteredStudents}
                  userRole={user?.role || 'RECECAO'}
                  onRegister={handleRegister}
                  onEdit={handleEdit}
                  onPayment={handlePayment}
                  onDetails={handleDetails}
                />
              </CardContent>
            </Card>

            <div className="flex flex-wrap items-center gap-4 p-4 bg-muted/50 rounded-lg">
              <span className="text-sm font-medium">Legenda:</span>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-muted border" />
                <span className="text-sm">Vago</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-status-available" />
                <span className="text-sm">Ocupado</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-status-cleaning" />
                <span className="text-sm">Pagamento Pendente</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-destructive" />
                <span className="text-sm">Indisponivel</span>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="payments" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Pagamentos Pendentes</CardTitle>
              </CardHeader>
              <CardContent>
                {pendingPayments.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Nao ha pagamentos pendentes.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {pendingPayments.map((student) => (
                      <div
                        key={student.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors"
                      >
                        <div>
                          <p className="font-medium text-base">{student.nome}</p>
                          <p className="text-sm text-muted-foreground">
                            {student.codigo_curso} - {student.data_entrada} - {student.data_saida}
                          </p>
                          {student.contribuinte && (
                            <p className="text-sm text-muted-foreground">NIF: {student.contribuinte}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-lg font-bold">{student.valor.toFixed(2)} EUR</span>
                          <Button onClick={() => handlePayment(student)}>
                            Gerir Pagamento
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notas Gerais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={generalNotes.content}
                  onChange={(e) => setGeneralNotes({ ...generalNotes, content: e.target.value })}
                  placeholder="Adicione notas gerais sobre a residencia, regras, etc..."
                  className="min-h-[200px] text-base"
                  disabled={!canManageNotes}
                />
                {canManageNotes && (
                  <Button onClick={handleSaveNotes}>
                    <Save className="w-4 h-4 mr-2" />
                    Guardar Notas
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      <AdminRegistrationModal
        open={adminModalOpen}
        onOpenChange={setAdminModalOpen}
        rooms={rooms}
        students={allocatedStudents}
        existingStudent={editingStudent}
        onSave={handleSaveStudent}
        apiRooms={apiRooms}
        apiBeds={apiBeds}
        apiAllocations={apiAllocations}
      />

      <ReceptionFormModal
        open={receptionModalOpen}
        onOpenChange={setReceptionModalOpen}
        student={selectedStudent}
        students={allocatedStudents}
        onSave={handleUpdateStudent}
        onSelectStudent={(s) => setSelectedStudent(s)}
      />

      <StudentDetailsModal
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
        student={selectedStudent}
        room={selectedRoom}
      />

      <PaymentModal
        open={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
        student={selectedStudent}
        onMarkAsPaid={handleMarkAsPaid}
        onGenerateReceipt={handleGenerateReceipt}
      />
    </div>
  );
}