import type {
  ApiStudent,
  ApiRoom,
  ApiBed,
  ApiAllocation,
  ApiPayment,
  ApiReceptionData,
  Student,
  Room,
  Bed,
  HistoryRecord,
  RoomType,
  RoomStatus,
  Gender,
  StayType,
  BedId,
  PaymentStatus,
} from '@/types';

/**
 * Maps backend genero (M/F) to frontend display type
 */
export function mapGeneroToRoomType(genero: 'M' | 'F'): RoomType {
  return genero === 'F' ? 'Feminino' : 'Masculino';
}

/**
 * Maps backend estado to frontend RoomStatus
 */
export function mapEstadoToStatus(estado: string, occupantCount: number): RoomStatus {
  switch (estado) {
    case 'INDISPONIVEL': return 'Indisponivel';
    case 'MANUTENCAO': return 'Manutencao';
    default: return occupantCount > 0 ? 'Ocupado' : 'Disponivel';
  }
}

/**
 * Extracts bed letter from identificacao (e.g., "11-A" -> "A")
 */
export function extractBedLetter(identificacao: string): BedId {
  const parts = identificacao.split('-');
  return (parts[parts.length - 1] || 'A') as BedId;
}

/**
 * Adapts a backend room + beds + allocations into a frontend Room
 */
export function adaptApiRoom(
  apiRoom: ApiRoom,
  beds: ApiBed[],
  allocations: ApiAllocation[],
  students: ApiStudent[]
): Room {
  const roomBeds = beds.filter(b => b.roomId === apiRoom.id);
  const roomAllocations = allocations.filter(a => a.roomId === apiRoom.id && a.ativo);

  const frontendBeds: Bed[] = roomBeds.map(bed => {
    const allocation = roomAllocations.find(a => a.bedId === bed.id);
    return {
      id: extractBedLetter(bed.identificacao),
      ocupado: bed.ocupada,
      student_id: allocation ? String(allocation.studentId) : null,
    };
  });

  // Ensure always 3 beds (A, B, C) even if backend has fewer
  const bedLetters: BedId[] = ['A', 'B', 'C'];
  const normalizedBeds = bedLetters.map(letter => {
    const existing = frontendBeds.find(b => b.id === letter);
    return existing || { id: letter, ocupado: false, student_id: null };
  });

  const occupantCount = roomAllocations.length;

  return {
    id: String(apiRoom.id),
    numero: parseInt(apiRoom.numero, 10) || 0,
    tipo: mapGeneroToRoomType(apiRoom.genero),
    capacidade: 3,
    estado: mapEstadoToStatus(apiRoom.estado, occupantCount),
    camas: normalizedBeds,
    observacoes: apiRoom.observacoes,
  };
}

/**
 * Adapts a backend student + related data into a frontend Student
 */
export function adaptApiStudent(
  apiStudent: ApiStudent,
  allocation: ApiAllocation | null,
  payment: ApiPayment | null,
  receptionData: ApiReceptionData | null,
  rooms: ApiRoom[],
  beds: ApiBed[]
): Student {
  const room = allocation ? rooms.find(r => r.id === allocation.roomId) : null;
  const bed = allocation ? beds.find(b => b.id === allocation.bedId) : null;

  const tipoCurso = apiStudent.tipo_curso;
  const tipoEstadia: StayType = tipoCurso === 'CURTA' ? 'Curta' : 'Longa';
  const valor = tipoCurso === 'CURTA' ? (payment?.valor ?? 20) : 0;

  const hasPayment = payment !== null;
  const paymentConfirmed = payment?.pagamentoConfirmado ?? false;
  const chaveEntregue = payment?.chaveEntregue ?? false;

  const paymentStatus: PaymentStatus =
    tipoCurso === 'LONGA' ? 'Pago' :
    paymentConfirmed ? 'Pago' : 'Pendente';

  // Determine genero from room type or default
  let genero: Gender = 'M';
  if (room) {
    genero = room.genero;
  }

  return {
    id: String(apiStudent.id),
    nome: apiStudent.nome,
    genero,
    email: apiStudent.email,
    codigo_curso: apiStudent.curso,
    tipo_estadia: tipoEstadia,
    valor,
    quarto_id: allocation ? String(allocation.roomId) : null,
    cama_id: bed ? extractBedLetter(bed.identificacao) : null,
    data_entrada: apiStudent.check_in ? apiStudent.check_in.split('T')[0] : '',
    data_saida: apiStudent.check_out ? apiStudent.check_out.split('T')[0] : '',
    telefone: receptionData?.telefone || apiStudent.telefone || '',
    morada: receptionData?.moradaAluno || '',
    contribuinte: receptionData?.nifAluno || apiStudent.nif || '',
    faturacao_nome: receptionData?.nomeFaturacao,
    faturacao_morada: receptionData?.moradaFaturacao,
    faturacao_nif: receptionData?.nifFaturacao,
    checkin: chaveEntregue,
    checkout: allocation ? !allocation.ativo : false,
    chave_entregue: chaveEntregue,
    pagamento_confirmado: paymentConfirmed,
    observacoes: apiStudent.observacoes || '',
    payment_status: paymentStatus,
    allocation_id: allocation?.id,
    payment_id: payment?.id,
    bed_db_id: bed?.id,
    room_db_id: room?.id,
  };
}

/**
 * Converts frontend Student data to backend Student POST body
 */
export function adaptStudentToApi(data: Partial<Student>): Record<string, unknown> {
  const toLocalDateTime = (date: string | null | undefined): string | null => {
    if (!date) return null;
    return date.includes('T') ? date : `${date}T00:00:00`;
  };

  return {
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
}

/**
 * Converts an inactive allocation into a HistoryRecord
 */
export function adaptAllocationToHistory(
  allocation: ApiAllocation,
  student: ApiStudent | undefined,
  room: ApiRoom | undefined,
  bed: ApiBed | undefined,
  payment: ApiPayment | undefined
): HistoryRecord {
  return {
    id: String(allocation.id),
    student_id: String(allocation.studentId),
    student_nome: student?.nome || 'Desconhecido',
    quarto_numero: room?.numero || '?',
    cama_id: bed ? extractBedLetter(bed.identificacao) : '?',
    data_entrada: allocation.dataInicio ? allocation.dataInicio.split('T')[0] : '',
    data_saida: allocation.dataFim ? allocation.dataFim.split('T')[0] : '',
    tipo_estadia: student?.tipo_curso === 'CURTA' ? 'Curta' : 'Longa',
    valor_pago: payment?.valor ?? 0,
    checkin: true,
    checkout: true,
  };
}
