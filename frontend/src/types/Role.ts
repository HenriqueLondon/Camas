// src/types/Role.ts
export enum Role {
    ADMINISTRACAO = "ADMINISTRACAO",
    ADMIN = "ADMIN",
    RECECAO = "RECECAO",
    CONTABILIDADE = "CONTABILIDADE",
    LIMPEZA = "LIMPEZA",
}

export const getRoleBadgeVariant = (role: Role) => {
console.log(role);
    switch (role) {
        case 'ADMIN':
            return 'destructive';
        case 'RECECAO':
            return 'default';
        case 'CONTABILIDADE':
            return 'secondary';
        case 'ADMINISTRACAO':
            return 'outline';
        case 'LIMPEZA':
            return 'outline';
        default:
            return 'default';
    }
};

export const getRoleLabel = (role: Role) => {
    switch (role) {
        case 'ADMIN':
            return 'Administrador';
        case 'RECECAO':
            return 'Receção';
        case 'CONTABILIDADE':
            return 'Contabilidade';
        case 'ADMINISTRACAO':
            return 'Administração';
        case 'LIMPEZA':
            return 'Limpeza';
        default:
            return 'UNDEFINED';
    }
};
