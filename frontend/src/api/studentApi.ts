import { Student } from '@/types';

const API_BASE_URL = 'http://localhost:8080/api';

export const studentApi = {
  // Buscar todos os formandos
  async getAll(): Promise<Student[]> {
    const response = await fetch(`${API_BASE_URL}/students`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao buscar formandos');
    }

    return response.json();
  },

  // Adicionar novo formando
  async create(studentData: Omit<Student, 'id'>): Promise<Student> {
    const response = await fetch(`${API_BASE_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(studentData),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Erro ao criar formando: ${error}`);
    }

    return response.json();
  },

  // Atualizar formando
  async update(id: string, studentData: Partial<Student>): Promise<Student> {
    const response = await fetch(`${API_BASE_URL}/students/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(studentData),
    });

    if (!response.ok) {
      throw new Error('Erro ao atualizar formando');
    }

    return response.json();
  },

  // Deletar formando
  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/students/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao deletar formando');
    }
  },
};