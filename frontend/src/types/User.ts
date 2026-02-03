// src/types/User.ts
import { Role } from "./Role";

export interface User {
id: number;
email: string;
name: string;
role: Role;
token: string;
expiresIn: number;
updatedAt: Date;
createdAt: Date;
}