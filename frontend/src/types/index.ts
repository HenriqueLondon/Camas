export type UserRole = 'ADMIN' | 'RECECAO' | 'CONTABILIDADE' | 'ADMINISTRACAO' | 'LIMPEZA';

export type RoomType = 'Feminino' | 'Masculino';

export type RoomStatus = 'Disponivel' | 'Ocupado' | 'A_Limpar' | 'Indisponivel' | 'Manutencao';

export type StayType = 'Curta' | 'Longa';

export type PaymentStatus = 'Pendente' | 'Pago';

export type Gender = 'M' | 'F';

export type BedId = 'A' | 'B' | 'C';

// ===== Frontend composite types (used by views) =====

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Bed {
  id: BedId;
  ocupado: boolean;
  student_id: string | null;
}

export interface Room {
  id: string;
  numero: number;
  tipo: RoomType;
  capacidade: number;
  estado: RoomStatus;
  camas: Bed[];
  observacoes?: string;
  occupants?: Student[];
}

export interface Student {
  id: string;
  // Campos Admin/Administracao
  nome: string;
  genero: Gender;
  email: string;
  codigo_curso: string;
  tipo_estadia: StayType;
  valor: number;
  quarto_id: string | null;
  cama_id: BedId | null;
  data_entrada: string;
  data_saida: string;

  // Campos Rececao - Dados do Aluno
  telefone?: string;
  morada?: string;
  contribuinte?: string;
  valor_recebido?: number;
  data_validacao?: string;

  // Campos Faturacao (opcional)
  faturacao_nome?: string;
  faturacao_morada?: string;
  faturacao_nif?: string;

  // Status
  checkin: boolean;
  checkout: boolean;
  chave_entregue: boolean;
  pagamento_confirmado: boolean;

  // Extra
  observacoes?: string;
  payment_status: PaymentStatus;

  // IDs de backend para operacoes API
  allocation_id?: number;
  payment_id?: number;
  bed_db_id?: number;
  room_db_id?: number;
}

export interface HistoryRecord {
  id: string;
  student_id: string;
  student_nome: string;
  quarto_numero: string;
  cama_id: string;
  data_entrada: string;
  data_saida: string;
  tipo_estadia: StayType;
  valor_pago: number;
  checkin: boolean;
  checkout: boolean;
  student?: Student;
  room?: Room;
}

export interface GeneralNotes {
  content: string;
  lastUpdated: string;
}

// ===== Backend API response types =====

export interface ApiStudent {
  id: number;
  nome: string;
  nif: string;
  telefone: string;
  email: string;
  curso: string;
  check_in: string;
  check_out: string;
  observacoes?: string;
  tipo_curso: 'CURTA' | 'LONGA';
}

export interface ApiRoom {
  id: number;
  numero: string;
  genero: 'M' | 'F';
  estado: 'DISPONIVEL' | 'INDISPONIVEL' | 'MANUTENCAO';
  observacoes?: string;
}

export interface ApiBed {
  id: number;
  roomId: number;
  identificacao: string;
  ocupada: boolean;
}

export interface ApiAllocation {
  id: number;
  ativo: boolean;
  roomId: number;
  bedId: number;
  studentId: number;
  criadoPor: number;
  dataInicio: string;
  dataFim: string;
}

export interface ApiPayment {
  id: number;
  student: ApiStudent;
  recebidoPor: { id: number; name: string; email: string };
  chaveEntregue: boolean;
  dataPagamento: string;
  descricao?: string;
  pagamentoConfirmado: boolean;
  tipoCurso: 'CURTA' | 'LONGA';
  valor: number;
}

export interface ApiReceptionData {
  id: number;
  studentId: number;
  telefone?: string;
  nifAluno?: string;
  moradaAluno?: string;
  nifFaturacao?: string;
  nomeFaturacao?: string;
  moradaFaturacao?: string;
  observacoes?: string;
}

// ===== Permission helpers =====

export const PERMISSIONS = {
  // Admin pode tudo
  canManageUsers: (role: UserRole) => role === 'ADMIN',

  // Admin + Administracao podem gerir ocupacao, quartos, notas, formandos
  canManageOccupations: (role: UserRole) => ['ADMIN', 'ADMINISTRACAO'].includes(role),
  canManageRooms: (role: UserRole) => ['ADMIN', 'ADMINISTRACAO'].includes(role),
  canManageNotes: (role: UserRole) => ['ADMIN', 'ADMINISTRACAO'].includes(role),
  canEditAllFields: (role: UserRole) => ['ADMIN', 'ADMINISTRACAO'].includes(role),
  canRegisterStudents: (role: UserRole) => ['ADMIN', 'ADMINISTRACAO'].includes(role),
  canPrintCleaning: (role: UserRole) => ['ADMIN', 'ADMINISTRACAO'].includes(role),

  // Rececao pode gerir check-in, chaves, pagamentos
  canManageCheckin: (role: UserRole) => ['ADMIN', 'RECECAO'].includes(role),
  canManageKeys: (role: UserRole) => ['ADMIN', 'RECECAO'].includes(role),
  canConfirmPayment: (role: UserRole) => ['ADMIN', 'RECECAO'].includes(role),
  canFillStudentData: (role: UserRole) => ['ADMIN', 'RECECAO'].includes(role),

  // Contabilidade pode ver relatorios e exportar
  canViewReports: (role: UserRole) => ['ADMIN', 'CONTABILIDADE'].includes(role),
  canExport: (role: UserRole) => ['ADMIN', 'CONTABILIDADE'].includes(role),

  // Leitura geral
  canReadOccupations: (role: UserRole) => ['ADMIN', 'ADMINISTRACAO', 'RECECAO', 'CONTABILIDADE'].includes(role),
  canSearch: (role: UserRole) => ['ADMIN', 'ADMINISTRACAO', 'RECECAO', 'CONTABILIDADE'].includes(role),
} as const;

// Nota para exibicao na Rececao
export const RECEPTION_NOTE = `*Os adultos deverao fazer o pagamento antecipado, no ato da entrega da chave do quarto (minimo a pagar 4 noites = 20€ e a partir daqui mais 5€/noite).`;
