import { apiGet, apiPost } from './apiClient';
import type { ApiAllocation } from '@/types';

export interface CreateAllocationRequest {
  studentId: number;
  roomId: number;
  bedId: number;
  criadoPor: number;
  dataInicio: string;
  dataFim: string;
  ativo?: boolean;
}

export async function getAll(): Promise<ApiAllocation[]> {
  return apiGet<ApiAllocation[]>('/allocation/allocations');
}

export async function getActive(): Promise<ApiAllocation[]> {
  return apiGet<ApiAllocation[]>('/allocation/active');
}

export async function getInactive(): Promise<ApiAllocation[]> {
  return apiGet<ApiAllocation[]>('/allocation/inactive');
}

export async function getById(id: number): Promise<ApiAllocation> {
  return apiGet<ApiAllocation>(`/allocation/allocation/${id}`);
}

export async function getByStudent(studentId: number): Promise<ApiAllocation[]> {
  return apiGet<ApiAllocation[]>(`/allocation/student/${studentId}`);
}

export async function getActiveByStudent(studentId: number): Promise<ApiAllocation> {
  return apiGet<ApiAllocation>(`/allocation/student/${studentId}/active`);
}

export async function getActiveByRoom(roomId: number): Promise<ApiAllocation[]> {
  return apiGet<ApiAllocation[]>(`/allocation/room/${roomId}/active`);
}

export async function create(data: CreateAllocationRequest): Promise<ApiAllocation> {
  return apiPost<ApiAllocation>('/allocation/createAllocation', data);
}

export async function deactivate(id: number): Promise<ApiAllocation> {
  return apiPost<ApiAllocation>(`/allocation/deactivate/${id}`);
}
