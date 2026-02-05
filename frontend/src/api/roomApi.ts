import { apiGet, apiPost, apiPut, apiDelete } from './apiClient';
import type { ApiRoom } from '@/types';

export async function getAll(): Promise<ApiRoom[]> {
  return apiGet<ApiRoom[]>('/room/rooms');
}

export async function getById(id: number): Promise<ApiRoom> {
  return apiGet<ApiRoom>(`/room/room/${id}`);
}

export async function create(room: Omit<ApiRoom, 'id'>): Promise<ApiRoom> {
  return apiPost<ApiRoom>('/room/createRoom', room);
}

export async function update(id: number, room: Partial<ApiRoom>): Promise<ApiRoom> {
  return apiPut<ApiRoom>(`/room/editRoom/${id}`, room);
}

export async function remove(id: number): Promise<void> {
  return apiDelete(`/room/deleteRoom/${id}`);
}
