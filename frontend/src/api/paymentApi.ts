import { apiGet, apiPost, apiPut, apiDelete } from './apiClient';
import type { ApiPayment } from '@/types';

export interface CreatePaymentRequest {
  studentId: number;
  recebidoPorId: number;
  chaveEntregue: boolean;
  dataPagamento?: string;
  descricao?: string;
  pagamentoConfirmado: boolean;
  tipoCurso: string;
  valor: number;
}

export async function getAll(): Promise<ApiPayment[]> {
  return apiGet<ApiPayment[]>('/payments');
}

export async function getById(id: number): Promise<ApiPayment> {
  return apiGet<ApiPayment>(`/payments/${id}`);
}

export async function getByStudent(studentId: number): Promise<ApiPayment[]> {
  return apiGet<ApiPayment[]>(`/payments/student/${studentId}`);
}

export async function getByStatus(confirmed: boolean): Promise<ApiPayment[]> {
  return apiGet<ApiPayment[]>(`/payments/status/${confirmed}`);
}

export async function getByChaveEntregue(chaveEntregue: boolean): Promise<ApiPayment[]> {
  return apiGet<ApiPayment[]>(`/payments/chave-entregue/${chaveEntregue}`);
}

export async function create(data: CreatePaymentRequest): Promise<ApiPayment> {
  return apiPost<ApiPayment>('/payments', data);
}

export async function confirm(id: number): Promise<ApiPayment> {
  return apiPost<ApiPayment>(`/payments/${id}/confirm`);
}

export async function update(id: number, data: Partial<CreatePaymentRequest>): Promise<ApiPayment> {
  return apiPut<ApiPayment>(`/payments/${id}`, data);
}

export async function remove(id: number): Promise<void> {
  return apiDelete(`/payments/${id}`);
}
