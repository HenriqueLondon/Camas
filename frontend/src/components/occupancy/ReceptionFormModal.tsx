import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Search } from 'lucide-react';
import { Student, RECEPTION_NOTE } from '@/types';
import { useToast } from '@/hooks/use-toast';

interface ReceptionFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student | null;
  students?: Student[]; // Para pesquisa por NIF
  onSave: (data: Partial<Student>) => void;
  onSelectStudent?: (student: Student) => void;
}

export function ReceptionFormModal({ 
  open, 
  onOpenChange, 
  student,
  students = [],
  onSave,
  onSelectStudent
}: ReceptionFormModalProps) {
  const { toast } = useToast();
  
  // Pesquisa por NIF
  const [searchNif, setSearchNif] = useState('');
  const [searchResults, setSearchResults] = useState<Student[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  
  // Form state - Dados do Aluno
  const [telefone, setTelefone] = useState('');
  const [morada, setMorada] = useState('');
  const [contribuinte, setContribuinte] = useState('');
  const [valorRecebido, setValorRecebido] = useState<number | undefined>(undefined);
  const [observacoes, setObservacoes] = useState('');
  const [chaveEntregue, setChaveEntregue] = useState(false);
  const [pagamentoRecebido, setPagamentoRecebido] = useState(false);
  
  // Form state - Dados de Faturação (opcional - caso não seja do aluno)
  const [usarDadosFaturacao, setUsarDadosFaturacao] = useState(false);
  const [faturacaoNome, setFaturacaoNome] = useState('');
  const [faturacaoMorada, setFaturacaoMorada] = useState('');
  const [faturacaoNif, setFaturacaoNif] = useState('');

  // Reset form when modal opens/closes or student changes
  useEffect(() => {
    if (open) {
      if (student) {
        setTelefone(student.telefone || '');
        setMorada(student.morada || '');
        setContribuinte(student.contribuinte || '');
        setValorRecebido(student.valor_recebido);
        setObservacoes(student.observacoes || '');
        setChaveEntregue(student.chave_entregue);
        setPagamentoRecebido(student.pagamento_confirmado);
        // Dados de faturação
        setUsarDadosFaturacao(!!student.faturacao_nome || !!student.faturacao_morada || !!student.faturacao_nif);
        setFaturacaoNome(student.faturacao_nome || '');
        setFaturacaoMorada(student.faturacao_morada || '');
        setFaturacaoNif(student.faturacao_nif || '');
        setShowSearch(false);
      } else {
        // Se não há aluno selecionado, mostrar pesquisa
        setShowSearch(true);
        setSearchNif('');
        setSearchResults([]);
        setUsarDadosFaturacao(false);
        setFaturacaoNome('');
        setFaturacaoMorada('');
        setFaturacaoNif('');
      }
    }
  }, [open, student]);

  // Pesquisa por NIF
  const handleNifSearch = () => {
    if (!searchNif.trim()) {
      toast({ title: 'Erro', description: 'Insira um NIF para pesquisar', variant: 'destructive' });
      return;
    }

    const results = students.filter(
      s => s.contribuinte?.includes(searchNif) && !s.checkin && !s.checkout
    );

    if (results.length === 0) {
      toast({ 
        title: 'Nenhum resultado', 
        description: 'Nenhum aluno pendente encontrado com este NIF', 
        variant: 'destructive' 
      });
    }
    setSearchResults(results);
  };

  const handleSelectFromSearch = (selectedStudent: Student) => {
    if (onSelectStudent) {
      onSelectStudent(selectedStudent);
    }
    setShowSearch(false);
  };

  const isShortStay = student?.tipo_estadia === 'Curta';

  // Verificar campos que faltam preencher (obrigatórios que a administração não preencheu)
  const missingFields = student ? {
    telefone: !student.telefone,
    morada: !student.morada,
  } : { telefone: true, morada: true };

  const handleSave = () => {
    if (!student) return;

    // Validation - campos obrigatórios
    if (!telefone.trim()) {
      toast({ title: 'Erro', description: 'Telefone é obrigatório', variant: 'destructive' });
      return;
    }
    if (!morada.trim()) {
      toast({ title: 'Erro', description: 'Morada é obrigatória', variant: 'destructive' });
      return;
    }
    if (!contribuinte.trim()) {
      toast({ title: 'Erro', description: 'Contribuinte é obrigatório', variant: 'destructive' });
      return;
    }
    if (isShortStay && (valorRecebido === undefined || valorRecebido <= 0)) {
      toast({ title: 'Erro', description: 'Valor recebido é obrigatório para curta duração', variant: 'destructive' });
      return;
    }
    if (!chaveEntregue) {
      toast({ title: 'Erro', description: 'Confirme a entrega da chave', variant: 'destructive' });
      return;
    }
    if (isShortStay && !pagamentoRecebido) {
      toast({ title: 'Erro', description: 'Confirme o recebimento do pagamento', variant: 'destructive' });
      return;
    }

    const updateData: Partial<Student> = {
      telefone,
      morada,
      contribuinte,
      valor_recebido: valorRecebido,
      data_validacao: new Date().toISOString().split('T')[0],
      observacoes,
      chave_entregue: chaveEntregue,
      pagamento_confirmado: pagamentoRecebido,
      checkin: true,
      payment_status: pagamentoRecebido ? 'Pago' : 'Pendente',
      // Dados de faturação (opcional)
      faturacao_nome: usarDadosFaturacao ? faturacaoNome : undefined,
      faturacao_morada: usarDadosFaturacao ? faturacaoMorada : undefined,
      faturacao_nif: usarDadosFaturacao ? faturacaoNif : undefined,
    };

    onSave({ ...student, ...updateData });
    toast({ title: 'Dados atualizados', description: `Dados de ${student.nome} foram guardados.` });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {student ? `Check-in: ${student.nome}` : 'Pesquisar Aluno por NIF'}
          </DialogTitle>
        </DialogHeader>

        {/* Reception Note */}
        <Alert className="border-status-cleaning bg-status-cleaning/10">
          <AlertCircle className="h-4 w-4 text-status-cleaning" />
          <AlertDescription className="text-sm">
            {RECEPTION_NOTE}
          </AlertDescription>
        </Alert>

        {/* Pesquisa por NIF */}
        {showSearch && !student && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  placeholder="Pesquisar por NIF..."
                  value={searchNif}
                  onChange={(e) => setSearchNif(e.target.value.replace(/\D/g, ''))}
                  className="h-11"
                  maxLength={9}
                />
              </div>
              <Button onClick={handleNifSearch}>
                <Search className="w-4 h-4 mr-2" />
                Pesquisar
              </Button>
            </div>

            {searchResults.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Resultados ({searchResults.length}):</p>
                {searchResults.map(s => (
                  <div 
                    key={s.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                    onClick={() => handleSelectFromSearch(s)}
                  >
                    <div>
                      <p className="font-medium">{s.nome}</p>
                      <p className="text-sm text-muted-foreground">
                        NIF: {s.contribuinte} • {s.codigo_curso}
                      </p>
                    </div>
                    <Button variant="outline" size="sm">Selecionar</Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Formulário de Check-in */}
        {student && (
          <>
            <div className="grid gap-5 py-4">
              {/* Student Info (Read-only) */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Aluno</p>
                  <p className="font-medium">{student.nome}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Curso</p>
                  <p className="font-medium">{student.codigo_curso}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Quarto / Cama</p>
                  <p className="font-medium">Quarto {student.quarto_id?.replace('room-', '')} - Cama {student.cama_id}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tipo Estadia</p>
                  <p className="font-medium">{student.tipo_estadia} Duração</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">NIF</p>
                  <p className="font-medium">{student.contribuinte || 'Não informado'}</p>
                </div>
              </div>

              {/* Campos a preencher - destacar os que faltam */}
              {(missingFields.telefone || missingFields.morada) && (
                <Alert className="border-primary/30 bg-primary/5">
                  <AlertCircle className="h-4 w-4 text-primary" />
                  <AlertDescription className="text-sm">
                    Os campos marcados com ⚠️ são obrigatórios e não foram preenchidos pela administração.
                  </AlertDescription>
                </Alert>
              )}

              {/* Telefone */}
              <div className="grid gap-2">
                <Label htmlFor="telefone" className="text-base font-medium">
                  Telefone * {missingFields.telefone && <span className="text-primary">⚠️</span>}
                </Label>
                <Input
                  id="telefone"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="Ex: 912 345 678"
                  className="text-base h-11"
                />
              </div>

              {/* Morada */}
              <div className="grid gap-2">
                <Label htmlFor="morada" className="text-base font-medium">
                  Morada * {missingFields.morada && <span className="text-primary">⚠️</span>}
                </Label>
                <Input
                  id="morada"
                  value={morada}
                  onChange={(e) => setMorada(e.target.value)}
                  placeholder="Morada completa do aluno"
                  className="text-base h-11"
                />
              </div>

              {/* Contribuinte - já preenchido pela admin, mas exibido */}
              <div className="grid gap-2">
                <Label htmlFor="contribuinte" className="text-base font-medium">Contribuinte (NIF) *</Label>
                <Input
                  id="contribuinte"
                  value={contribuinte}
                  onChange={(e) => setContribuinte(e.target.value.replace(/\D/g, '').slice(0, 9))}
                  placeholder="Ex: 123456789"
                  className="text-base h-11"
                  maxLength={9}
                  disabled={!!student.contribuinte} // Disabled se já preenchido
                />
              </div>

              {/* Valor Recebido - Only for short stay */}
              {isShortStay && (
                <div className="grid gap-2">
                  <Label htmlFor="valorRecebido" className="text-base font-medium">Valor Recebido (€) *</Label>
                  <Input
                    id="valorRecebido"
                    type="number"
                    value={valorRecebido || ''}
                    onChange={(e) => setValorRecebido(Number(e.target.value))}
                    placeholder="Valor pago pelo aluno"
                    className="text-base h-11"
                  />
                  <p className="text-sm text-muted-foreground">
                    Valor a pagar: €{student.valor.toFixed(2)}
                  </p>
                </div>
              )}

              {/* Separador - Dados de Faturação */}
              <div className="border-t pt-4 mt-2">
                <div className="flex items-center space-x-3 mb-4">
                  <Checkbox
                    id="usarDadosFaturacao"
                    checked={usarDadosFaturacao}
                    onCheckedChange={(checked) => setUsarDadosFaturacao(checked as boolean)}
                    className="h-5 w-5"
                  />
                  <Label htmlFor="usarDadosFaturacao" className="text-base font-medium cursor-pointer">
                    Usar dados de faturação diferentes do aluno
                  </Label>
                </div>

                {usarDadosFaturacao && (
                  <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
                    <div className="grid gap-2">
                      <Label htmlFor="faturacaoNome" className="text-base font-medium">Nome para Faturação</Label>
                      <Input
                        id="faturacaoNome"
                        value={faturacaoNome}
                        onChange={(e) => setFaturacaoNome(e.target.value)}
                        placeholder="Nome para faturação"
                        className="text-base h-11"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="faturacaoMorada" className="text-base font-medium">Morada para Faturação</Label>
                      <Input
                        id="faturacaoMorada"
                        value={faturacaoMorada}
                        onChange={(e) => setFaturacaoMorada(e.target.value)}
                        placeholder="Morada para faturação"
                        className="text-base h-11"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="faturacaoNif" className="text-base font-medium">NIF para Faturação</Label>
                      <Input
                        id="faturacaoNif"
                        value={faturacaoNif}
                        onChange={(e) => setFaturacaoNif(e.target.value.replace(/\D/g, '').slice(0, 9))}
                        placeholder="NIF para faturação"
                        className="text-base h-11"
                        maxLength={9}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Observações */}
              <div className="grid gap-2">
                <Label htmlFor="observacoes" className="text-base font-medium">Descrição / Observações</Label>
                <Textarea
                  id="observacoes"
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Notas adicionais..."
                  className="text-base min-h-[80px]"
                />
              </div>

              {/* Checkboxes */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="chave"
                    checked={chaveEntregue}
                    onCheckedChange={(checked) => setChaveEntregue(checked as boolean)}
                    className="h-5 w-5"
                  />
                  <Label htmlFor="chave" className="text-base font-medium cursor-pointer">
                    Chave Entregue *
                  </Label>
                </div>

                {isShortStay && (
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="pagamento"
                      checked={pagamentoRecebido}
                      onCheckedChange={(checked) => setPagamentoRecebido(checked as boolean)}
                      className="h-5 w-5"
                    />
                    <Label htmlFor="pagamento" className="text-base font-medium cursor-pointer">
                      Pagamento Recebido *
                    </Label>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)} className="text-base h-11">
                Cancelar
              </Button>
              <Button onClick={handleSave} className="text-base h-11">
                Confirmar Check-in
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}