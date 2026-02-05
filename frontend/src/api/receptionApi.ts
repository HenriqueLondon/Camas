import { apiGet, apiPost, apiPut } from './apiClient';
import type { ApiReceptionData } from '@/types';

export interface CreateReceptionRequest {
  studentId: number;
  telefone?: string;
  nifAluno?: string;
  moradaAluno?: string;
  nifFaturacao?: string;
  nomeFaturacao?: string;
  moradaFaturacao?: string;
  observacoes?: string;
}

export async function getAll(): Promise<ApiReceptionData[]> {
  return apiGet<ApiReceptionData[]>('/reception/data');
}

export async function getByStudent(studentId: number): Promise<ApiReceptionData> {
  return apiGet<ApiReceptionData>(`/reception/student/${studentId}`);
}

export async function create(data: CreateReceptionRequest): Promise<ApiReceptionData> {
  return apiPost<ApiReceptionData>('/reception/createData', data);
}

export async function update(id: number, data: Partial<CreateReceptionRequest>): Promise<ApiReceptionData> {
  return apiPut<ApiReceptionData>(`/reception/editData/${id}`, data);
}
