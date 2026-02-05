import { useState, useMemo, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { mockRooms, mockGeneralNotes } from '@/data/mockData';
import { Room, Student, PERMISSIONS, GeneralNotes, RECEPTION_NOTE } from '@/types';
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
import { Download, FileText, Save, Calendar, AlertCircle, UserPlus, Printer } from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';

const API_BASE = 'http://localhost:8080/api';

interface BackendStudent {
  id: number;
  nome: string;
  nif: string;
  telefone: string;
  email: string;
  curso: string;
  check_in: string;
  check_out: string;
  observacoes: string | null;
  tipo_curso: 'CURTA' | 'LONGA';
}

function mapBackendToFrontend(s: BackendStudent): Student {
  return {
    id: String(s.id),
    nome: s.nome,
    genero: 'M' as const,
    email: s.email,
    codigo_curso: s.curso,
    tipo_estadia: s.tipo_curso === 'LONGA' ? 'Longa' : 'Curta',
    valor: s.tipo_curso === 'LONGA' ? 0 : 20,
    quarto_id: null,
    cama_id: null,
    data_entrada: s.check_in ? s.check_in.split('T')[0] : '',
    data_saida: s.check_out ? s.check_out.split('T')[0] : '',
    telefone: s.telefone,
    contribuinte: s.nif,
    checkin: false,
    checkout: false,
    chave_entregue: false,
    pagamento_confirmado: false,
    observacoes: s.observacoes || '',
    payment_status: 'Pendente',
  };
}

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function OccupancyView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [generalNotes, setGeneralNotes] = useState<GeneralNotes>(mockGeneralNotes);
  const [activeTab, setActiveTab] = useState('occupancy');
  const [loading, setLoading] = useState(true);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState<SearchField>('all');

  // Modal states
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [receptionModalOpen, setReceptionModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const isAdmin = user?.role === 'ADMIN';
  const isReception = user?.role === 'RECECAO';
  const isAccounting = user?.role === 'CONTABILIDADE';

  const femaleRooms = mockRooms.filter(r => r.tipo === 'Feminino').sort((a, b) => a.numero - b.numero);
  const maleRooms = mockRooms.filter(r => r.tipo === 'Masculino').sort((a, b) => a.numero - b.numero);

  const canExport = user?.role ? PERMISSIONS.canExport(user.role) : false;
  const canManageNotes = user?.role ? PERMISSIONS.canManageNotes(user.role) : false;

  // Fetch students from API
  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/students`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Erro ao carregar formandos');
      const data: BackendStudent[] = await res.json();
      setStudents(data.map(mapBackendToFrontend));
    } catch (error) {
      console.error('Erro ao carregar formandos:', error);
      toast({ title: 'Erro', description: 'Não foi possível carregar os formandos', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Filter students based on search
  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;

    const query = searchQuery.toLowerCase();

    return students.filter(student => {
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
  }, [students, searchQuery, searchField]);

  const handleSearch = (query: string, field: SearchField) => {
    setSearchQuery(query);
    setSearchField(field);
  };

  // Admin actions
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

  // Reception: Check-in action
  const handleCheckin = (student: Student) => {
    setSelectedStudent(student);
    setReceptionModalOpen(true);
  };

  const handleSaveStudent = async (data: Partial<Student>) => {
    const backendData = {
      nome: data.nome,
      nif: data.contribuinte || '000000000',
      telefone: data.telefone || '000000000',
      email: data.email,
      curso: data.codigo_curso,
      check_in: data.data_entrada ? `${data.data_entrada}T00:00:00` : undefined,
      check_out: data.data_saida ? `${data.data_saida}T00:00:00` : undefined,
      tipo_curso: data.tipo_estadia === 'Longa' ? 'LONGA' : 'CURTA',
      observacoes: data.observacoes || '',
    };

    try {
      if (editingStudent) {
        // UPDATE existing student
        const res = await fetch(`${API_BASE}/students/${editingStudent.id}`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify(backendData),
        });
        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(errorText || 'Erro ao atualizar formando');
        }
        toast({ title: 'Aluno atualizado', description: `${data.nome}` });
      } else {
        // CREATE new student
        const res = await fetch(`${API_BASE}/students`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(backendData),
        });
        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(errorText || 'Erro ao criar formando');
        }
        toast({ title: 'Aluno registado', description: `${data.nome}` });
      }
      // Reload students from API
      fetchStudents();
    } catch (error) {
      console.error('Erro ao guardar formando:', error);
      toast({
        title: 'Erro',
        description: error instanceof Error ? error.message : 'Não foi possível guardar o formando',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateStudent = (data: Partial<Student>) => {
    setStudents(prev => prev.map(s =>
      s.id === data.id ? { ...s, ...data } as Student : s
    ));
  };

  const handleMarkAsPaid = (student: Student) => {
    setStudents(prev => prev.map(s =>
      s.id === student.id ? { ...s, payment_status: 'Pago', pagamento_confirmado: true } as Student : s
    ));
  };

  const handleGenerateReceipt = (student: Student) => {
    toast({ title: 'Recibo gerado', description: `Recibo para ${student.nome}` });
  };

  const handleSaveNotes = () => {
    setGeneralNotes({
      ...generalNotes,
      lastUpdated: new Date().toISOString(),
    });
    toast({ title: 'Notas guardadas', description: 'As notas foram atualizadas com sucesso.' });
  };

  const handleExportPDF = () => {
    toast({ title: 'Exportando PDF', description: 'O ficheiro está a ser gerado...' });
  };

  const handleExportCSV = () => {
    toast({ title: 'Exportando CSV', description: 'O ficheiro está a ser gerado...' });
  };

  const handlePrintCleaning = () => {
    toast({ title: 'Imprimindo PDF Limpeza', description: 'O documento está a ser gerado...' });
  };

  // Pending payments
  const pendingPayments = filteredStudents.filter(s => s.payment_status === 'Pendente');

  // Students pending check-in (for reception)
  const pendingCheckin = students.filter(s => !s.checkin && !s.checkout);

  return (
    <div className="space-y-6">
      {/* Header with update date */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestão de Ocupação</h1>
          <p className="text-muted-foreground flex items-center gap-2 mt-1">
            <Calendar className="w-4 h-4" />
            Última atualização: {format(new Date(generalNotes.lastUpdated), "dd/MM/yyyy 'às' HH:mm", { locale: pt })}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {isAdmin && (
            <>
              <Button onClick={() => { setEditingStudent(null); setAdminModalOpen(true); }}>
                <UserPlus className="w-4 h-4 mr-2" />
                Novo Aluno
              </Button>
              <Button variant="outline" onClick={handlePrintCleaning}>
                <Printer className="w-4 h-4 mr-2" />
                PDF Limpeza
              </Button>
            </>
          )}
          {canExport && (
            <>
              <Button variant="outline" onClick={handleExportPDF}>
                <Download className="w-4 h-4 mr-2" />
                Exportar PDF
              </Button>
              <Button variant="outline" onClick={handleExportCSV}>
                <FileText className="w-4 h-4 mr-2" />
                Exportar CSV
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Reception Note */}
      {isReception && (
        <Alert className="border-status-cleaning bg-status-cleaning/10">
          <AlertCircle className="h-4 w-4 text-status-cleaning" />
          <AlertDescription className="text-sm font-medium">
            {RECEPTION_NOTE}
          </AlertDescription>
        </Alert>
      )}

      {/* Global Search */}
      <GlobalSearch
        onSearch={handleSearch}
        placeholder="Pesquisar por nome, curso, data ou contribuinte..."
      />

      {/* Loading state */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">A carregar formandos...</div>
      ) : (
        /* Navigation Tabs */
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-12">
            <TabsTrigger value="occupancy" className="text-base">Ocupação</TabsTrigger>
            <TabsTrigger value="payments" className="text-base">Pagamentos</TabsTrigger>
            <TabsTrigger value="notes" className="text-base">Notas</TabsTrigger>
          </TabsList>

          <TabsContent value="occupancy" className="space-y-6 mt-6">
            {/* Pending Check-ins for Reception */}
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
                    {pendingCheckin.map(student => (
                      <div
                        key={student.id}
                        className="flex items-center justify-between p-3 border rounded-lg bg-background"
                      >
                        <div>
                          <p className="font-medium">{student.nome}</p>
                          <p className="text-sm text-muted-foreground">
                            {student.codigo_curso} • Quarto {student.quarto_id?.replace('room-', '')} - Cama {student.cama_id}
                          </p>
                        </div>
                        <Button onClick={() => handleCheckin(student)}>
                          Fazer Check-in
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Female Wing */}
            <Card>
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
            <Card>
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

            {/* Status Legend */}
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
                <span className="text-sm">Indisponível</span>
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
                    Não há pagamentos pendentes.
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
                            {student.codigo_curso} • {format(new Date(student.data_entrada), "dd/MM", { locale: pt })} - {format(new Date(student.data_saida), "dd/MM/yyyy", { locale: pt })}
                          </p>
                          {student.contribuinte && (
                            <p className="text-sm text-muted-foreground">NIF: {student.contribuinte}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-lg font-bold">{student.valor.toFixed(2)}</span>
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
                  placeholder="Adicione notas gerais sobre a residência, regras, etc..."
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

      {/* Modals */}
      <AdminRegistrationModal
        open={adminModalOpen}
        onOpenChange={setAdminModalOpen}
        rooms={mockRooms}
        students={students}
        existingStudent={editingStudent}
        onSave={handleSaveStudent}
      />

      <ReceptionFormModal
        open={receptionModalOpen}
        onOpenChange={setReceptionModalOpen}
        student={selectedStudent}
        students={students}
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
