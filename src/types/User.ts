// src/types/User.ts
import { Role } from "./Role";

export interface User {
    id: number;
    username: string;
    email: string;
    password: string;
    ativo: boolean;
    role: Role;
}