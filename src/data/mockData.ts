import { Room, Student, HistoryRecord, GeneralNotes, Bed } from '@/types';

// Generate beds for a room
const generateBeds = (): Bed[] => {
  return [
    { id: 'A', ocupado: false, student_id: null },
    { id: 'B', ocupado: false, student_id: null },
    { id: 'C', ocupado: false, student_id: null },
  ];
};

// Generate rooms (excluding 8, 13, and 14 is unavailable)
export const generateRooms = (): Room[] => {
  const rooms: Room[] = [];
  
  for (let i = 1; i <= 20; i++) {
    // Skip rooms 8 and 13
    if (i === 8 || i === 13) continue;
    
    const isUnavailable = i === 14;
    
    // Assign tipo based on room number
    let tipo: 'Feminino' | 'Masculino';
    if (i <= 7 || i === 9 || i === 10) {
      tipo = 'Feminino';
    } else {
      tipo = 'Masculino';
    }
    
    rooms.push({
      id: `room-${i}`,
      numero: i,
      tipo,
      capacidade: 3,
      estado: isUnavailable ? 'Indisponivel' : 'Disponivel',
      camas: generateBeds(),
    });
  }
  
  return rooms;
};

export const mockStudents: Student[] = [
  {
    id: 'student-1',
    nome: 'Maria Silva',
    genero: 'F',
    email: 'maria.silva@email.pt',
    codigo_curso: 'INF-2024-001',
    tipo_estadia: 'Longa',
    valor: 0,
    quarto_id: 'room-2',
    cama_id: 'A',
    data_entrada: '2024-09-01',
    data_saida: '2025-06-30',
    telefone: '912345678',
    morada: 'Rua das Flores 123, Lisboa',
    contribuinte: '123456789',
    checkin: true,
    checkout: false,
    chave_entregue: true,
    pagamento_confirmado: true,
    observacoes: '',
    payment_status: 'Pago',
  },
  {
    id: 'student-2',
    nome: 'João Santos',
    genero: 'M',
    email: 'joao.santos@email.pt',
    codigo_curso: 'MEC-2024-015',
    tipo_estadia: 'Curta',
    valor: 20,
    quarto_id: 'room-11',
    cama_id: 'B',
    data_entrada: '2024-12-01',
    data_saida: '2024-12-15',
    telefone: '923456789',
    morada: 'Av. da República 45, Porto',
    contribuinte: '234567890',
    valor_recebido: 20,
    data_validacao: '2024-12-01',
    checkin: true,
    checkout: false,
    chave_entregue: true,
    pagamento_confirmado: true,
    observacoes: '',
    payment_status: 'Pago',
  },
  {
    id: 'student-3',
    nome: 'Ana Costa',
    genero: 'F',
    email: 'ana.costa@email.pt',
    codigo_curso: 'ADM-2024-008',
    tipo_estadia: 'Curta',
    valor: 20,
    quarto_id: 'room-4',
    cama_id: 'C',
    data_entrada: '2024-12-10',
    data_saida: '2024-12-20',
    checkin: false,
    checkout: false,
    chave_entregue: false,
    pagamento_confirmado: false,
    observacoes: 'Primeira estadia',
    payment_status: 'Pendente',
  },
  {
    id: 'student-4',
    nome: 'Pedro Oliveira',
    genero: 'M',
    email: 'pedro.oliveira@email.pt',
    codigo_curso: 'ELE-2024-022',
    tipo_estadia: 'Longa',
    valor: 0,
    quarto_id: 'room-15',
    cama_id: 'A',
    data_entrada: '2024-09-15',
    data_saida: '2025-07-15',
    telefone: '934567890',
    morada: 'Praça Central 10, Coimbra',
    contribuinte: '345678901',
    checkin: true,
    checkout: false,
    chave_entregue: true,
    pagamento_confirmado: true,
    observacoes: '',
    payment_status: 'Pago',
  },
  {
    id: 'student-5',
    nome: 'Sofia Ferreira',
    genero: 'F',
    email: 'sofia.ferreira@email.pt',
    codigo_curso: 'TUR-2024-033',
    tipo_estadia: 'Curta',
    valor: 20,
    quarto_id: 'room-6',
    cama_id: 'B',
    data_entrada: '2024-12-15',
    data_saida: '2024-12-25',
    checkin: false,
    checkout: false,
    chave_entregue: false,
    pagamento_confirmado: false,
    observacoes: '',
    payment_status: 'Pendente',
  },
];

export const mockHistory: HistoryRecord[] = [
  {
    id: 'history-1',
    student_id: 'student-old-1',
    quarto_id: 'room-5',
    cama_id: 'A',
    data_entrada: '2024-10-01',
    data_saida: '2024-10-15',
    tipo_estadia: 'Curta',
    valor_pago: 20,
    checkin: true,
    checkout: true,
  },
  {
    id: 'history-2',
    student_id: 'student-old-2',
    quarto_id: 'room-7',
    cama_id: 'C',
    data_entrada: '2024-10-10',
    data_saida: '2024-11-10',
    tipo_estadia: 'Curta',
    valor_pago: 20,
    checkin: true,
    checkout: true,
  },
];

export const mockGeneralNotes: GeneralNotes = {
  content: 'Regras para adultos: Silêncio após as 22h. Proibido fumar nos quartos. Visitas autorizadas até às 20h.',
  lastUpdated: new Date().toISOString(),
};

export const mockRooms = generateRooms();

// Helper to get room occupants
export const getRoomOccupants = (roomId: string): Student[] => {
  return mockStudents.filter(s => s.quarto_id === roomId && !s.checkout);
};

// Update room states based on occupants
export const updateRoomStates = (): Room[] => {
  return mockRooms.map(room => {
    if (room.estado === 'Indisponivel' || room.estado === 'Manutencao') return room;
    
    const occupants = getRoomOccupants(room.id);
    const hasOccupants = occupants.length > 0;
    
    // Update bed states
    const updatedBeds = room.camas.map(bed => {
      const studentInBed = occupants.find(s => s.cama_id === bed.id);
      return {
        ...bed,
        ocupado: !!studentInBed,
        student_id: studentInBed?.id || null,
      };
    });
    
    return {
      ...room,
      estado: hasOccupants ? 'Ocupado' : 'Disponivel',
      camas: updatedBeds,
      occupants,
    };
  });
};

// Get available beds in a room
export const getAvailableBeds = (room: Room, students: Student[]): Bed[] => {
  const occupiedBedIds = students
    .filter(s => s.quarto_id === room.id && !s.checkout)
    .map(s => s.cama_id);
  
  return room.camas.filter(bed => !occupiedBedIds.includes(bed.id));
};
