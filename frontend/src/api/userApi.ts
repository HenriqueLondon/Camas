import { apiGet, apiPost, apiPut, apiPatch, apiDelete } from './apiClient';
import type { User } from '@/types/User';

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: string;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
}

export async function getAll(): Promise<ApiUser[]> {
  return apiGet<ApiUser[]>('/users');
}

export async function getById(id: number): Promise<ApiUser> {
  return apiGet<ApiUser>(`/users/${id}`);
}

export async function create(user: CreateUserRequest): Promise<ApiUser> {
  return apiPost<ApiUser>('/users', user);
}

export async function update(id: number, user: UpdateUserRequest): Promise<ApiUser> {
  return apiPut<ApiUser>(`/users/${id}`, user);
}

export async function remove(id: number): Promise<void> {
  return apiDelete(`/users/${id}`);
}

export async function toggleStatus(id: number, ativo: boolean): Promise<ApiUser> {
  return apiPatch<ApiUser>(`/users/${id}/status?ativo=${ativo}`);
}
