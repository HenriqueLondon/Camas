import { apiGet, apiPost, apiPut, apiDelete } from './apiClient';
import type { ApiStudent } from '@/types';

export async function getAll(): Promise<ApiStudent[]> {
  return apiGet<ApiStudent[]>('/students');
}

export async function create(studentData: Omit<ApiStudent, 'id'>): Promise<ApiStudent> {
  return apiPost<ApiStudent>('/students', studentData);
}

export async function update(id: number, studentData: Partial<ApiStudent>): Promise<ApiStudent> {
  return apiPut<ApiStudent>(`/students/${id}`, studentData);
}

export async function remove(id: number): Promise<void> {
  return apiDelete(`/students/${id}`);
}

export async function searchByName(nome: string): Promise<ApiStudent[]> {
  return apiGet<ApiStudent[]>(`/students/search?nome=${encodeURIComponent(nome)}`);
}

export async function searchByNif(nif: string): Promise<ApiStudent[]> {
  return apiGet<ApiStudent[]>(`/students/search?nif=${encodeURIComponent(nif)}`);
}

export async function searchByCurso(curso: string): Promise<ApiStudent[]> {
  return apiGet<ApiStudent[]>(`/students/search?curso=${encodeURIComponent(curso)}`);
}
