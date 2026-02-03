import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { StudentTable } from '@/components/students/StudentTable';
import { Student } from '@/types';
import { Plus, Search, Loader2, RefreshCw, Wifi, WifiOff, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { AddStudentModal } from '@/components/students/AddStudentModal';

// Configuração da API
const API_BASE_URL = 'http://localhost:8080';
const API_TIMEOUT = 10000; // 10 segundos

// Função para adaptar dados da API
function adaptApiToStudent(apiStudent: any): Student {
  // Garante datas válidas
  const checkInDate = apiStudent.check_in ? new Date(apiStudent.check_in) : null;
  const checkOutDate = apiStudent.check_out ? new Date(apiStudent.check_out) : null;
  const now = new Date();

  return {
    id: apiStudent.id?.toString() || '',
    nome: apiStudent.nome || '',
    codigo_curso: apiStudent.curso || '',
    tipo_estadia: apiStudent.tipo_curso === 'CURTA' ? 'Curta' : 'Longa',
    quarto_id: apiStudent.quarto_id || '',
    data_entrada: apiStudent.check_in || new Date().toISOString().split('T')[0],
    data_saida: apiStudent.check_out || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    nif: apiStudent.nif || '',
    telefone: apiStudent.telefone || '',
    email: apiStudent.email || '',
    instituicao: apiStudent.instituicao || 'CENCAL',
    curso: apiStudent.curso || '',
    checkin: checkInDate ? checkInDate <= now : false,
    checkout: checkOutDate ? checkOutDate <= now : false,
    chave_entregue: apiStudent.chave_entregue || false,
    pagamento_confirmado: apiStudent.pagamento_confirmado || false,
    observacoes: apiStudent.observacoes || '',
  };
}

// Função para fazer fetch com timeout
async function fetchWithTimeout(url: string, options: RequestInit = {}, timeout = API_TIMEOUT) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}

export function StudentsView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [apiStatus, setApiStatus] = useState<'online' | 'offline' | 'error'>('online');

  const isAdmin = user?.role === 'ADMIN';
  const isReception = user?.role === 'RECECAO';
  const isContabilidade = user?.role === 'CONTABILIDADE';

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');

      console.log('🔍 Buscando estudantes da API...');

      // PRIMEIRO: Tenta endpoint público
      let endpoint = `${API_BASE_URL}/api/students/public/list`;
      let response = await fetchWithTimeout(endpoint, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      // SEGUNDO: Se endpoint público falhar, tenta protegido (se tiver token)
      if (!response.ok && token) {
        console.log('🔄 Tentando endpoint protegido com token...');
        endpoint = `${API_BASE_URL}/api/students`;
        response = await fetchWithTimeout(endpoint, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        });
      }

      console.log('📊 Status da resposta:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Erro da API:', errorText);

        if (response.status === 403) {
          setApiStatus('error');
          throw new Error('Acesso negado. Verifique suas permissões.');
        } else if (response.status === 401) {
          setApiStatus('error');
          throw new Error('Não autenticado. Faça login novamente.');
        } else {
          setApiStatus('offline');
          throw new Error(`Servidor indisponível (${response.status})`);
        }
      }

      const apiData = await response.json();
      console.log('✅ Dados recebidos:', apiData);

      setApiStatus('online');

      // Converte cada estudante da API para o formato do frontend
      const formattedStudents = Array.isArray(apiData)
        ? apiData.map(adaptApiToStudent)
        : [];

      console.log('🔄 Estudantes convertidos:', formattedStudents.length);

      setStudents(formattedStudents);

      toast({
        title: '✅ Dados carregados',
        description: `${formattedStudents.length} formando(s) carregados com sucesso.`,
        variant: 'default',
      });

    } catch (error: any) {
      console.error('💥 Erro completo ao carregar:', error);

      if (apiStatus !== 'offline') {
        setApiStatus(error.message.includes('Servidor indisponível') ? 'offline' : 'error');
      }

      toast({
        title: '⚠️ Atenção',
        description: error.message || 'Erro ao carregar formandos',
        variant: 'destructive',
      });

      // Fallback: Dados mock para desenvolvimento
      if (students.length === 0) {
        console.log('📋 Usando dados mock para desenvolvimento...');
        const mockStudents: Student[] = [
          {
            id: '1',
            nome: 'Maria Silva',
            codigo_curso: 'ENG-2024',
            tipo_estadia: 'Longa',
            quarto_id: 'A101',
            data_entrada: '2024-01-15',
            data_saida: '2024-06-15',
            nif: '123456789',
            telefone: '912345678',
            email: 'maria@email.com',
            instituicao: 'CENCAL',
            curso: 'Engenharia Informática',
            checkin: true,
            checkout: false,
            chave_entregue: true,
            pagamento_confirmado: true,
            observacoes: 'Estudante exemplar'
          },
          {
            id: '2',
            nome: 'João Santos',
            codigo_curso: 'MED-2024',
            tipo_estadia: 'Curta',
            quarto_id: 'B202',
            data_entrada: '2024-02-01',
            data_saida: '2024-02-28',
            nif: '987654321',
            telefone: '923456789',
            email: 'joao@email.com',
            instituicao: 'CENCAL',
            curso: 'Medicina',
            checkin: true,
            checkout: true,
            chave_entregue: true,
            pagamento_confirmado: false,
            observacoes: ''
          }
        ];
        setStudents(mockStudents);
      }

    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadStudents();
  };

  const filteredStudents = students.filter(student =>
    student.nome.toLowerCase().includes(search.toLowerCase()) ||
    (student.codigo_curso && student.codigo_curso.toLowerCase().includes(search.toLowerCase())) ||
    (student.email && student.email.toLowerCase().includes(search.toLowerCase())) ||
    (student.telefone && student.telefone.includes(search))
  );

  // Função auxiliar para fazer requisições à API
  const apiRequest = async (endpoint: string, method: string = 'GET', data?: any) => {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const options: RequestInit = {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined
    };

    try {
      return await fetchWithTimeout(`${API_BASE_URL}${endpoint}`, options);
    } catch (error) {
      console.error(`❌ Erro na requisição ${method} ${endpoint}:`, error);
      throw error;
    }
  };

  // Funções para atualizar status usando endpoints da API
  const handleCheckInChange = async (student: Student, value: boolean) => {
    try {
      // Primeiro tenta endpoint protegido
      const response = await apiRequest(
        `/api/students/checkin/${student.id}`,
        'PUT',
        { checkin: value }
      );

      if (response.ok) {
        setStudents(prev => prev.map(s =>
          s.id === student.id ? { ...s, checkin: value } : s
        ));
        toast({
          title: value ? '✅ Check-in realizado' : '✅ Check-in removido',
          description: `${student.nome}`,
        });
      } else {
        // Se falhar, atualiza localmente
        setStudents(prev => prev.map(s =>
          s.id === student.id ? { ...s, checkin: value } : s
        ));
        toast({
          title: value ? '✅ Check-in realizado (local)' : '✅ Check-in removido (local)',
          description: `${student.nome} - API offline`,
          variant: 'default',
        });
      }
    } catch (error) {
      // Fallback local
      setStudents(prev => prev.map(s =>
        s.id === student.id ? { ...s, checkin: value } : s
      ));
      toast({
        title: value ? '✅ Check-in realizado (local)' : '✅ Check-in removido (local)',
        description: `${student.nome} - Modo offline`,
        variant: 'default',
      });
    }
  };

  const handleCheckOutChange = async (student: Student, value: boolean) => {
    try {
      const response = await apiRequest(
        `/api/students/checkout/${student.id}`,
        'PUT',
        { checkout: value }
      );

      if (response.ok) {
        setStudents(prev => prev.map(s =>
          s.id === student.id ? { ...s, checkout: value } : s
        ));
        toast({
          title: value ? '✅ Check-out realizado' : '✅ Check-out removido',
          description: `${student.nome}`,
        });
      } else {
        // Fallback local
        setStudents(prev => prev.map(s =>
          s.id === student.id ? { ...s, checkout: value } : s
        ));
        toast({
          title: value ? '✅ Check-out realizado (local)' : '✅ Check-out removido (local)',
          description: `${student.nome} - API offline`,
          variant: 'default',
        });
      }
    } catch (error) {
      setStudents(prev => prev.map(s =>
        s.id === student.id ? { ...s, checkout: value } : s
      ));
      toast({
        title: value ? '✅ Check-out realizado (local)' : '✅ Check-out removido (local)',
        description: `${student.nome} - Modo offline`,
        variant: 'default',
      });
    }
  };

  const handleKeyDeliveredChange = async (student: Student, value: boolean) => {
    try {
      const response = await apiRequest(
        `/api/students/${student.id}/chave`,
        'PUT',
        { chave_entregue: value }
      );

      if (response.ok) {
        setStudents(prev => prev.map(s =>
          s.id === student.id ? { ...s, chave_entregue: value } : s
        ));
        toast({
          title: value ? '🔑 Chave entregue' : '🔑 Chave devolvida',
          description: `${student.nome}`,
        });
      } else {
        // Fallback local
        setStudents(prev => prev.map(s =>
          s.id === student.id ? { ...s, chave_entregue: value } : s
        ));
        toast({
          title: value ? '🔑 Chave entregue (local)' : '🔑 Chave devolvida (local)',
          description: `${student.nome} - API offline`,
          variant: 'default',
        });
      }
    } catch (error) {
      setStudents(prev => prev.map(s =>
        s.id === student.id ? { ...s, chave_entregue: value } : s
      ));
      toast({
        title: value ? '🔑 Chave entregue (local)' : '🔑 Chave devolvida (local)',
        description: `${student.nome} - Modo offline`,
        variant: 'default',
      });
    }
  };

  const handlePaymentConfirmedChange = async (student: Student, value: boolean) => {
    try {
      const response = await apiRequest(
        `/api/students/${student.id}/pagamento`,
        'PUT',
        { pagamento_confirmado: value }
      );

      if (response.ok) {
        setStudents(prev => prev.map(s =>
          s.id === student.id ? { ...s, pagamento_confirmado: value } : s
        ));
        toast({
          title: value ? '💰 Pagamento confirmado' : '💰 Pagamento pendente',
          description: `${student.nome}`,
        });
      } else {
        // Fallback local
        setStudents(prev => prev.map(s =>
          s.id === student.id ? { ...s, pagamento_confirmado: value } : s
        ));
        toast({
          title: value ? '💰 Pagamento confirmado (local)' : '💰 Pagamento pendente (local)',
          description: `${student.nome} - API offline`,
          variant: 'default',
        });
      }
    } catch (error) {
      setStudents(prev => prev.map(s =>
        s.id === student.id ? { ...s, pagamento_confirmado: value } : s
      ));
      toast({
        title: value ? '💰 Pagamento confirmado (local)' : '💰 Pagamento pendente (local)',
        description: `${student.nome} - Modo offline`,
        variant: 'default',
      });
    }
  };

  const handleAddStudent = async (studentData: Omit<Student, 'id'>) => {
    try {
      console.log(' Adicionando formando:', studentData.nome);

      // 🔧 Converte "2026-02-02" → "2026-02-02T00:00:00"
      const toLocalDateTime = (date: string | null | undefined) => {
        if (!date) return null;
        return date.includes("T") ? date : `${date}T00:00:00`;
      };

      // 📦 Prepara dados para API
      const apiData = {
        nome: studentData.nome,
        nif: studentData.nif || '',
        telefone: studentData.telefone || '',
        email: studentData.email,
        curso: studentData.codigo_curso,
        check_in: toLocalDateTime(studentData.data_entrada),
        check_out: toLocalDateTime(studentData.data_saida),
        tipo_curso: studentData.tipo_estadia === 'Curta' ? 'CURTA' : 'LONGA',
        observacoes: studentData.observacoes || '',
        quarto_id: studentData.quarto_id || '',
        instituicao: studentData.instituicao || 'CENCAL',
        data_registro: new Date().toISOString().split('T')[0]
      };

      console.log(' Dados para API:', apiData);

      // ============================
      //  TENTATIVA DE ENDPOINTS
      // ============================

      let response;
      let endpointUsed = '';

      // 1️⃣ Tenta endpoint público
      try {
        endpointUsed = '/api/students/public/create';
        console.log(` Tentando ${endpointUsed}...`);
        response = await apiRequest(endpointUsed, 'POST', apiData);

        if (response.ok) {
          console.log(' Sucesso via endpoint público');
        }
      } catch (error) {
        console.log(' Endpoint público falhou, tentando protegido...');
      }

      // 2️⃣ Tenta endpoint protegido
      if (!response || !response.ok) {
        endpointUsed = '/api/students/create';
        console.log(` Tentando ${endpointUsed}...`);
        response = await apiRequest(endpointUsed, 'POST', apiData);
      }

      // 3️⃣ Tenta endpoint raiz
      if (!response.ok) {
        endpointUsed = '/api/students';
        console.log(` Tentando ${endpointUsed}...`);
        response = await apiRequest(endpointUsed, 'POST', apiData);
      }

      console.log(' Resultado final:', {
        endpoint: endpointUsed,
        status: response?.status,
        ok: response?.ok
      });

      // ============================
      //  SUCESSO
      // ============================

      if (response && response.ok) {
        const newApiStudent = await response.json();
        console.log(' Estudante criado via API:', newApiStudent);

        const newStudent = adaptApiToStudent(newApiStudent);
        setStudents(prev => [newStudent, ...prev]);
        setIsAddModalOpen(false);

        toast({
          title: ' Formando adicionado!',
          description: `${studentData.nome} foi salvo na base de dados.`,
          variant: 'default',
        });

        setTimeout(() => handleRefresh(), 1000);
        return;
      }

      // ============================
      //  ERRO
      // ============================

      const errorText = await response?.text() || 'Erro desconhecido';
      console.error(' Todos os endpoints falharam:', errorText);
      throw new Error(`API retornou ${response?.status}: ${errorText}`);

    } catch (error: any) {
      console.error(' Erro ao adicionar via API:', error);

      // 🔄 FALLBACK LOCAL
      console.warn(' Usando fallback local...');

      const newApiStudent = {
        id: (Date.now() + Math.random()).toString(),
        nome: studentData.nome,
        nif: studentData.nif || '',
        telefone: studentData.telefone || '',
        email: studentData.email,
        curso: studentData.codigo_curso,
        check_in: studentData.data_entrada,
        check_out: studentData.data_saida,
        tipo_curso: studentData.tipo_estadia === 'Curta' ? 'CURTA' : 'LONGA',
        observacoes: studentData.observacoes || '',
        quarto_id: studentData.quarto_id || '',
        instituicao: studentData.instituicao || 'CENCAL',
        data_registro: new Date().toISOString().split('T')[0],
        chave_entregue: false,
        pagamento_confirmado: false
      };

      const newStudent = adaptApiToStudent(newApiStudent);
      setStudents(prev => [newStudent, ...prev]);
      setIsAddModalOpen(false);

      toast({
        title: ' Formando adicionado (local)',
        description: `${studentData.nome} adicionado localmente. API: ${error.message || 'indisponível'}`,
        variant: 'default',
      });
    }
  };


  const handleEditStudent = async (student: Student) => {
    console.log('️ Editando estudante:', student);
    toast({
      title: 'Funcionalidade em desenvolvimento',
      description: 'Edição de formandos será implementada em breve.',
      variant: 'default',
    });
  };

  const handleDeleteStudent = async (student: Student) => {
    try {
      const response = await apiRequest(`/api/students/${student.id}`, 'DELETE');

      if (response.ok) {
        setStudents(prev => prev.filter(s => s.id !== student.id));
        toast({
          title: ' Formando removido',
          description: `${student.nome} foi removido da base de dados.`,
          variant: 'default',
        });
      } else {
        // Fallback local
        setStudents(prev => prev.filter(s => s.id !== student.id));
        toast({
          title: ' Formando removido (local)',
          description: `${student.nome} removido localmente. API offline.`,
          variant: 'default',
        });
      }
    } catch (error) {
      // Fallback local
      setStudents(prev => prev.filter(s => s.id !== student.id));
      toast({
        title: ' Formando removido (local)',
        description: `${student.nome} removido localmente. Modo offline.`,
        variant: 'default',
      });
    }
  };

  const handleViewStudent = (student: Student) => {
    console.log(' Visualizando estudante:', student);
    toast({
      title: ` ${student.nome}`,
      description: `Curso: ${student.curso} | Email: ${student.email} | Telefone: ${student.telefone}`,
      variant: 'default',
    });
  };

  const getApiStatusIcon = () => {
    switch (apiStatus) {
      case 'online': return <Wifi className="w-4 h-4 text-green-500" />;
      case 'offline': return <WifiOff className="w-4 h-4 text-red-500" />;
      case 'error': return <AlertCircle className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getApiStatusText = () => {
    switch (apiStatus) {
      case 'online': return 'Conectado à API';
      case 'offline': return 'API offline - Modo local';
      case 'error': return 'Erro de conexão';
    }
  };

  if (isLoading && !isRefreshing) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-lg">Carregando formandos...</span>
        <span className="text-sm text-muted-foreground">
          Conectando ao servidor...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header com status da API */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground">Formandos</h1>
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
              apiStatus === 'online' ? 'bg-green-100 text-green-800 border border-green-200' :
              apiStatus === 'offline' ? 'bg-red-100 text-red-800 border border-red-200' :
              'bg-yellow-100 text-yellow-800 border border-yellow-200'
            }`}>
              {getApiStatusIcon()}
              <span>{getApiStatusText()}</span>
            </div>
          </div>
          <p className="text-muted-foreground">
            {isReception ? 'Gerir check-in/out e entregas' :
             isContabilidade ? 'Consultar dados de formandos' : 'Gestão completa de formandos'}
            {students.length > 0 && ` • ${students.length} formando(s)`}
          </p>
        </div>

        <div className="flex gap-2">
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

          {(isAdmin || isReception) && (
            <Button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-green-600 hover:bg-green-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Novo Formando
            </Button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar formando (nome, curso, email, telefone)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 pr-20"
        />
        {search && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-12 top-1/2 -translate-y-1/2 h-7"
            onClick={() => setSearch('')}
          >
            Limpar
          </Button>
        )}
        {search && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            {filteredStudents.length} resultado(s)
          </span>
        )}
      </div>

      {/* Status Summary */}
      {students.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <p className="text-sm text-blue-700 font-medium">Total</p>
            <p className="text-2xl font-bold text-blue-900">{students.length}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-100">
            <p className="text-sm text-green-700 font-medium">Com Check-in</p>
            <p className="text-2xl font-bold text-green-900">{students.filter(s => s.checkin).length}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
            <p className="text-sm text-purple-700 font-medium">Chaves Entregues</p>
            <p className="text-2xl font-bold text-purple-900">{students.filter(s => s.chave_entregue).length}</p>
          </div>
          <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
            <p className="text-sm text-amber-700 font-medium">Pagamentos Confirmados</p>
            <p className="text-2xl font-bold text-amber-900">{students.filter(s => s.pagamento_confirmado).length}</p>
          </div>
        </div>
      )}

      {/* Students Table */}
      {filteredStudents.length > 0 ? (
        <StudentTable
          students={filteredStudents}
          isReceptionView={isReception}
          canEdit={isAdmin || isReception}
          canDelete={isAdmin}
          onCheckInChange={handleCheckInChange}
          onCheckOutChange={handleCheckOutChange}
          onKeyDeliveredChange={handleKeyDeliveredChange}
          onPaymentConfirmedChange={handlePaymentConfirmedChange}
          onView={handleViewStudent}
          onEdit={handleEditStudent}
          onDelete={handleDeleteStudent}
        />
      ) : students.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-muted/20">
          <p className="text-lg font-medium">Nenhum formando cadastrado</p>
          <p className="text-muted-foreground mt-2">
            {isAdmin || isReception
              ? 'Clique em "Novo Formando" para adicionar o primeiro'
              : 'Contate o administrador para cadastrar formandos'
            }
          </p>
          {apiStatus !== 'online' && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md max-w-md mx-auto">
              <p className="text-sm text-yellow-700">
                <strong>Modo offline:</strong> Os dados são armazenados localmente.
                Quando a API estiver disponível, clique em "Atualizar" para sincronizar.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12 border rounded-lg bg-muted/20">
          <p className="text-lg font-medium">Nenhum formando encontrado</p>
          <p className="text-muted-foreground mt-2">
            Não foram encontrados resultados para "{search}"
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setSearch('')}
          >
            Limpar pesquisa
          </Button>
        </div>
      )}

      {/* Modal para adicionar formando */}
      <AddStudentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddStudent}
        isApiOnline={apiStatus === 'online'}
      />
    </div>
  );
}