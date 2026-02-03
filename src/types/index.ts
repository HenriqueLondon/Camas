export type UserRole = 'ADMIN' | 'RECECAO' | 'CONTABILIDADE' | 'ADMINISTRACAO' | 'LIMPEZA';

export type RoomType = 'Feminino' | 'Masculino';

export type RoomStatus = 'Disponivel' | 'Ocupado' | 'A_Limpar' | 'Indisponivel' | 'Manutencao';

export type StayType = 'Curta' | 'Longa';

export type PaymentStatus = 'Pendente' | 'Pago';

export type Gender = 'M' | 'F';

export type BedId = 'A' | 'B' | 'C';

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
  // Campos Admin/Administração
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
  
  // Campos Receção - Dados do Aluno
  telefone?: string;
  morada?: string;
  contribuinte?: string;
  valor_recebido?: number;
  data_validacao?: string;
  
  // Campos Faturação (opcional - caso não seja do aluno)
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
}

export interface HistoryRecord {
  id: string;
  student_id: string;
  quarto_id: string;
  cama_id: BedId;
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

// Permission helpers
export const PERMISSIONS = {
  // Admin pode tudo
  canManageUsers: (role: UserRole) => role === 'ADMIN',
  canManageOccupations: (role: UserRole) => role === 'ADMIN',
  canManageRooms: (role: UserRole) => role === 'ADMIN',
  canManageNotes: (role: UserRole) => role === 'ADMIN',
  canEditAllFields: (role: UserRole) => role === 'ADMIN',
  
  // Receção pode gerir check-in, chaves, pagamentos
  canManageCheckin: (role: UserRole) => ['Admin', 'Rececao'].includes(role),
  canManageKeys: (role: UserRole) => ['Admin', 'Rececao'].includes(role),
  canConfirmPayment: (role: UserRole) => ['Admin', 'Rececao'].includes(role),
  canFillStudentData: (role: UserRole) => ['Admin', 'Rececao'].includes(role),
  
  // Contabilidade pode ver relatórios e exportar
  canViewReports: (role: UserRole) => ['Admin', 'Contabilidade'].includes(role),
  canExport: (role: UserRole) => ['Admin', 'Contabilidade'].includes(role),
  
  // Leitura geral
  canReadOccupations: (role: UserRole) => ['Admin', 'Rececao', 'Contabilidade'].includes(role),
  canSearch: (role: UserRole) => ['Admin', 'Rececao', 'Contabilidade'].includes(role),
} as const;

// Nota para exibição na Receção
export const RECEPTION_NOTE = `*Os adultos deverão fazer o pagamento antecipado, no ato da entrega da chave do quarto (mínimo a pagar 4 noites = 20€ e a partir daqui mais 5€/noite).`;
