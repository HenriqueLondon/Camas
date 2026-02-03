import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { StudentTable } from '@/components/students/StudentTable';
import { mockStudents } from '@/data/mockData';
import { Student } from '@/types';
import { Plus, Search, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export function StudentsView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [search, setSearch] = useState('');

  const isAdmin = user?.role === 'Admin';
  const isReception = user?.role === 'Rececao';

  const filteredStudents = students.filter(student => 
    student.nome.toLowerCase().includes(search.toLowerCase()) ||
    student.codigo_curso.toLowerCase().includes(search.toLowerCase())
  );

  const handleCheckInChange = (student: Student, value: boolean) => {
    setStudents(prev => prev.map(s => 
      s.id === student.id ? { ...s, checkin: value } : s
    ));
    toast({
      title: value ? 'Check-in realizado' : 'Check-in removido',
      description: `${student.nome}`,
    });
  };

  const handleCheckOutChange = (student: Student, value: boolean) => {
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
            <Button>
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

      {/* Students Table */}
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
        onDelete={(student) => console.log('Delete student:', student)}
      />
    </div>
  );
}
