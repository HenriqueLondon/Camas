import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (studentData: any) => void;
}

export function AddStudentModal({ isOpen, onClose, onSubmit }: AddStudentModalProps) {
  const [formData, setFormData] = useState({
    nome: '',
    codigo_curso: '',
    tipo_estadia: 'Longa',
    quarto_id: '',
    data_entrada: new Date().toISOString().split('T')[0],
    data_saida: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    nif: '',
    telefone: '',
    email: '',
    instituicao: '',
    curso: '',
    observacoes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Adicionar Novo Formando</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Informações Pessoais */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Informações Pessoais</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome Completo *</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({...formData, nome: e.target.value})}
                  placeholder="João Silva Santos"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nif">NIF</Label>
                <Input
                  id="nif"
                  value={formData.nif}
                  onChange={(e) => setFormData({...formData, nif: e.target.value})}
                  placeholder="123456789"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="joao@email.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="telefone">Telefone</Label>
                <Input
                  id="telefone"
                  value={formData.telefone}
                  onChange={(e) => setFormData({...formData, telefone: e.target.value})}
                  placeholder="912345678"
                />
              </div>
            </div>
          </div>

          {/* Informações Acadêmicas */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Informações Acadêmicas</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="instituicao">Instituição</Label>
                <Input
                  id="instituicao"
                  value={formData.instituicao}
                  onChange={(e) => setFormData({...formData, instituicao: e.target.value})}
                  placeholder="CENCAL"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="curso">Curso</Label>
                <Input
                  id="curso"
                  value={formData.curso}
                  onChange={(e) => setFormData({...formData, curso: e.target.value})}
                  placeholder="Gestão Hoteleira"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="codigo_curso">Código Curso *</Label>
                <Input
                  id="codigo_curso"
                  value={formData.codigo_curso}
                  onChange={(e) => setFormData({...formData, codigo_curso: e.target.value})}
                  placeholder="GH2024-001"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tipo_estadia">Tipo de Estadia</Label>
                <Select
                  value={formData.tipo_estadia}
                  onValueChange={(value) => setFormData({...formData, tipo_estadia: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecionar tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Longa">Longa Duração</SelectItem>
                    <SelectItem value="Curta">Curta Duração</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Alojamento */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Alojamento</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quarto_id">Número do Quarto</Label>
                <Input
                  id="quarto_id"
                  value={formData.quarto_id}
                  onChange={(e) => setFormData({...formData, quarto_id: e.target.value})}
                  placeholder="Q-101"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="data_entrada">Data de Entrada *</Label>
                <Input
                  id="data_entrada"
                  type="date"
                  value={formData.data_entrada}
                  onChange={(e) => setFormData({...formData, data_entrada: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="data_saida">Data de Saída *</Label>
              <Input
                id="data_saida"
                type="date"
                value={formData.data_saida}
                onChange={(e) => setFormData({...formData, data_saida: e.target.value})}
                required
              />
            </div>
          </div>

          {/* Observações */}
          <div className="space-y-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              value={formData.observacoes}
              onChange={(e) => setFormData({...formData, observacoes: e.target.value})}
              placeholder="Notas adicionais..."
              rows={3}
            />
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-green-600 hover:bg-green-700">
              Adicionar Formando
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}