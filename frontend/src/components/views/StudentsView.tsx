import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { StudentTable } from '@/components/students/StudentTable';
import { Student, ApiRoom, ApiBed, ApiAllocation } from '@/types';
import { Plus, Search, Loader2, RefreshCw, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

// Importação do Modal que você deseja
import { AdminRegistrationModal } from '@/components/occupancy/AdminRegistrationModal';
import { StudentDetailsModal } from '@/components/occupancy/StudentDetailsModal';

// APIs necessárias para o AdminRegistrationModal
import { roomApi, bedApi, allocationApi, studentApi } from '@/api';
import { adaptApiRoom, adaptApiStudent } from '@/utils/adapters';

const API_BASE_URL = 'http://localhost:8080';

export function StudentsView() {
  const { user } = useAuth();
  const { toast } = useToast();

  // Estados de Dados
  const [students, setStudents] = useState<Student[]>([]);
  const [apiRooms, setApiRooms] = useState<ApiRoom[]>([]);
  const [apiBeds, setApiBeds] = useState<ApiBed[]>([]);
  const [apiAllocations, setApiAllocations] = useState<ApiAllocation[]>([]);

  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // --- ESTADOS DOS MODAIS (CONFIGURADOS PARA O SEU BOTÃO) ---
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'ADMINISTRACAO';

  // Carregar todos os dados necessários (Alunos + Quartos + Camas)
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [roomsData, bedsData, allocData, studentsData] = await Promise.all([
        roomApi.getAll(),
        bedApi.getAll(),
        allocationApi.getActive(),
        studentApi.getAll(),
      ]);

      setApiRooms(roomsData);
      setApiBeds(bedsData);
      setApiAllocations(allocData);

      // Adaptar estudantes para o formato do sistema
      const formattedStudents = studentsData.map((s: any) => {
        const allocation = allocData.find((a: any) => a.studentId === s.id && a.ativo) || null;
        return adaptApiStudent(s, allocation, null, null, roomsData, bedsData);
      });

      setStudents(formattedStudents);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Função para salvar (utilizada pelo AdminRegistrationModal)
  const handleSaveStudent = async (data: Partial<Student>) => {
    try {
      if (editingStudent) {
        await studentApi.update(parseInt(editingStudent.id), data as any);
        toast({ title: 'Sucesso', description: 'Dados atualizados.' });
      } else {
        const created = await studentApi.create(data as any);
        if (data.room_db_id && data.bed_db_id) {
          await allocationApi.create({
            studentId: created.id,
            roomId: data.room_db_id,
            bedId: data.bed_db_id,
            criadoPor: parseInt(user?.id || '1'),
            dataInicio: data.data_entrada ? `${data.data_entrada}T00:00:00` : new Date().toISOString(),
            dataFim: data.data_saida ? `${data.data_saida}T00:00:00` : new Date().toISOString(),
          });
        }
        toast({ title: 'Sucesso', description: 'Aluno registado com sucesso.' });
      }
      setAdminModalOpen(false);
      fetchData();
    } catch (error) {
      toast({ title: 'Erro', description: 'Falha ao salvar.', variant: 'destructive' });
    }
  };

  const filteredStudents = students.filter(s =>
    s.nome.toLowerCase().includes(search.toLowerCase())
  );

  // Preparar lista de quartos adaptados para o modal
  const rooms = apiRooms.map(r => adaptApiRoom(r, apiBeds, apiAllocations, students));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Formandos</h1>

        {/* --- O SEU BOTÃO EXATAMENTE COMO PEDIU --- */}
        {isAdmin && (
          <Button
            onClick={() => {
              setEditingStudent(null);
              setSelectedRoom(null);
              setAdminModalOpen(true);
            }}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Novo Aluno
          </Button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="animate-spin" /></div>
      ) : (
        <StudentTable
          students={filteredStudents}
          onView={(s) => { setSelectedStudent(s); setDetailsModalOpen(true); }}
          onEdit={(s) => { setEditingStudent(s); setAdminModalOpen(true); }}
          onDelete={() => {}}
          canEdit={isAdmin}
          canDelete={isAdmin}
        />
      )}

      {/* --- CHAMADA DO MODAL QUE VOCÊ PRECISA --- */}
      <AdminRegistrationModal
        open={adminModalOpen}
        onOpenChange={setAdminModalOpen}
        rooms={rooms}
        students={students}
        existingStudent={editingStudent}
        onSave={handleSaveStudent}
        apiRooms={apiRooms}
        apiBeds={apiBeds}
        apiAllocations={apiAllocations}
      />

      <StudentDetailsModal
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
        student={selectedStudent}
        room={selectedRoom}
      />
    </div>
  );
}