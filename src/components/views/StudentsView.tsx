import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { StudentTable } from '@/components/students/StudentTable';
import { Student } from '@/types';
import { Plus, Search, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

export function StudentsView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === 'ADMIN';
  const isReception = user?.role === 'RECECAO';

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

  const filteredStudents = students.filter(student =>
    student.nome.toLowerCase().includes(search.toLowerCase()) ||
    student.codigo_curso.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (student: Student) => {
    if (!confirm(`Tem a certeza que deseja remover ${student.nome}?`)) return;

    try {
      const res = await fetch(`${API_BASE}/students/${student.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error('Erro ao remover formando');
      toast({ title: 'Formando removido', description: student.nome });
      fetchStudents();
    } catch (error) {
      console.error('Erro ao remover formando:', error);
      toast({ title: 'Erro', description: 'Não foi possível remover o formando', variant: 'destructive' });
    }
  };

  const handleCheckInChange = async (student: Student, value: boolean) => {
    setStudents(prev => prev.map(s =>
      s.id === student.id ? { ...s, checkin: value } : s
    ));
    toast({
      title: value ? 'Check-in realizado' : 'Check-in removido',
      description: `${student.nome}`,
    });
  };

  const handleCheckOutChange = async (student: Student, value: boolean) => {
    setStudents(prev => prev.map(s =>
      s.id === student.id ? { ...s, checkout: value } : s
    ));
    toast({
      title: value ? 'Check-out realizado' : 'Check-out removido',
      description: `${student.nome}`,
    });
  };

  const handleKeyDeliveredChange = (student: Student, value: boolean) => {
    setStudents(prev => prev.map(s =>
      s.id === student.id ? { ...s, chave_entregue: value } : s
    ));
    toast({
      title: value ? 'Chave entregue' : 'Chave devolvida',
      description: `${student.nome}`,
    });
  };

  const handlePaymentConfirmedChange = (student: Student, value: boolean) => {
    setStudents(prev => prev.map(s =>
      s.id === student.id ? { ...s, pagamento_confirmado: value } : s
    ));
    toast({
      title: value ? 'Pagamento confirmado' : 'Pagamento pendente',
      description: `${student.nome}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Formandos</h1>
          <p className="text-muted-foreground">
            {isReception ? 'Gerir check-in/out e entregas' : 'Gestão de formandos'}
          </p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <Button onClick={() => {/* TODO: open modal */}}>
              <Plus className="w-4 h-4 mr-2" />
              Novo Formando
            </Button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar formando..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">A carregar formandos...</div>
      ) : (
        <StudentTable
          students={filteredStudents}
          isReceptionView={isReception}
          canEdit={isAdmin}
          canDelete={isAdmin}
          onCheckInChange={handleCheckInChange}
          onCheckOutChange={handleCheckOutChange}
          onKeyDeliveredChange={handleKeyDeliveredChange}
          onPaymentConfirmedChange={handlePaymentConfirmedChange}
          onView={(student) => console.log('View student:', student)}
          onEdit={(student) => console.log('Edit student:', student)}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
