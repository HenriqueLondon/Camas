// Mock Data - Replace with API calls to Spring Boot
const mockRooms = [
    { id: 1, numero: '101', genero: 'F', estado: 'disponivel', camas: ['A', 'B', 'C'] },
    { id: 2, numero: '102', genero: 'F', estado: 'ocupado', camas: ['A', 'B', 'C'] },
    { id: 3, numero: '103', genero: 'F', estado: 'disponivel', camas: ['A', 'B', 'C'] },
    { id: 4, numero: '201', genero: 'M', estado: 'disponivel', camas: ['A', 'B', 'C'] },
    { id: 5, numero: '202', genero: 'M', estado: 'ocupado', camas: ['A', 'B', 'C'] },
    { id: 6, numero: '203', genero: 'M', estado: 'manutencao', camas: ['A', 'B', 'C'] },
];

const mockRoles = [
    { id: 1, role: "ADMIN"}
]

const mockStudents = [
    { id: 1, nome: 'Maria Silva', genero: 'F', email: 'maria@email.com', contribuinte: '123456789', curso: 'Medicina', tipo_duracao: 'Longa', data_entrada: '2024-09-01', data_saida: '2025-06-30', quarto: '102', cama: 'A', telefone: '912345678', morada: 'Rua das Flores, 123', checkin: true, chave_entregue: true, pagamento_confirmado: true },
    { id: 2, nome: 'Ana Costa', genero: 'F', email: 'ana@email.com', contribuinte: '987654321', curso: 'Enfermagem', tipo_duracao: 'Curta', data_entrada: '2024-12-01', data_saida: '2024-12-15', quarto: '102', cama: 'B', valor: 20, checkin: false, chave_entregue: false, pagamento_confirmado: false },
    { id: 3, nome: 'João Santos', genero: 'M', email: 'joao@email.com', contribuinte: '456789123', curso: 'Engenharia', tipo_duracao: 'Longa', data_entrada: '2024-09-01', data_saida: '2025-06-30', quarto: '202', cama: 'A', telefone: '923456789', morada: 'Av. Central, 456', checkin: true, chave_entregue: true, pagamento_confirmado: true },
];

const mockLogs = [
    { id: 1, data: '2024-12-29 10:30', utilizador: 'Admin', acao: 'Login', detalhes: 'Sessão iniciada' },
    { id: 2, data: '2024-12-29 10:35', utilizador: 'Admin', acao: 'Criar Aluno', detalhes: 'Maria Silva registada' },
];

// Data store
let appData = {
    rooms: [...mockRooms],
    students: [...mockStudents],
    roles: [...mockRoles],
    logs: [...mockLogs]
};

// API simulation functions - Replace with fetch calls to Spring Boot
const API = {
    getStudents: () => Promise.resolve(appData.students),
    getStudent: (id) => Promise.resolve(appData.students.find(s => s.id === id)),
    createStudent: (data) => {
        const newStudent = { ...data, id: Date.now() };
        appData.students.push(newStudent);
        return Promise.resolve(newStudent);
    },
    updateStudent: (id, data) => {
        const index = appData.students.findIndex(s => s.id === id);
        if (index !== -1) {
            appData.students[index] = { ...appData.students[index], ...data };
        }
        return Promise.resolve(appData.students[index]);
    },
    getRooms: () => Promise.resolve(appData.rooms),
    getUsers: () => Promise.resolve(appData.users),
    createUser: (data) => {
        const newUser = { ...data, id: Date.now(), ativo: true };
        appData.users.push(newUser);
        return Promise.resolve(newUser);
    },
    searchByNif: (nif) => Promise.resolve(appData.students.find(s => s.contribuinte === nif)),
    addLog: (acao, detalhes) => {
        const log = { id: Date.now(), data: new Date().toLocaleString('pt-PT'), utilizador: currentUser?.nome || 'Sistema', acao, detalhes };
        appData.logs.unshift(log);
        return Promise.resolve(log);
    }
};
