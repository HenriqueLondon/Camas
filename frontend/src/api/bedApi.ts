import { apiGet, apiPut } from './apiClient';
import type { ApiBed } from '@/types';

export async function getAll(): Promise<ApiBed[]> {
  return apiGet<ApiBed[]>('/bed/beds');
}

export async function getByRoom(roomId: number): Promise<ApiBed[]> {
  return apiGet<ApiBed[]>(`/bed/room/${roomId}`);
}

export async function getAvailableByRoom(roomId: number): Promise<ApiBed[]> {
  return apiGet<ApiBed[]>(`/bed/room/${roomId}/available`);
}

export async function getAvailable(): Promise<ApiBed[]> {
  return apiGet<ApiBed[]>('/bed/available');
}

export async function occupy(id: number): Promise<ApiBed> {
  return apiPut<ApiBed>(`/bed/occupy/${id}`, {});
}

export async function release(id: number): Promise<ApiBed> {
  return apiPut<ApiBed>(`/bed/release/${id}`, {});
}
