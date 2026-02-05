import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Edit, Lock, Mail, Shield, Trash2, UserPlus, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { User } from '@/types/User';
import { Role, getRoleBadgeVariant, getRoleLabel } from '@/types/Role';
import { useAuth } from '@/contexts/AuthContext';

const API_BASE = 'http://localhost:8080/api/users';

function UserManagementView() {
  const { toast } = useToast();
  const { updateUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [name, setName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(Role.RECECAO);

  // -------------------------------
  // HELPER: obtém token do localStorage
  // -------------------------------
  const getToken = (): string | null => localStorage.getItem('token');

  const authHeaders = (token: string) => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  });

  // -------------------------------
  // LOAD USERS
  // -------------------------------
  const loadUsers = async () => {
    const token = getToken();

    if (!token) {
      toast({
        title: 'Sessão expirada',
        description: 'Por favor faz login novamente.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(API_BASE, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Erro ${response.status}: ${errorBody}`);
      }

      const data: User[] = await response.json();
      setUsers(data);
    } catch (err: any) {
      toast({
        title: 'Erro ao carregar utilizadores',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // -------------------------------
  // OPEN MODAL
  // -------------------------------
  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setName(user.name);
      setFormEmail(user.email);
      setRole(user.role);
      setPassword('');
    } else {
      setEditingUser(null);
      setName('');
      setFormEmail('');
      setRole(Role.RECECAO);
      setPassword('');
    }
    setModalOpen(true);
  };

  // -------------------------------
  // SAVE USER (CREATE OR EDIT)
  // -------------------------------
  const handleSave = async () => {
    const token = getToken();

    if (!name || !formEmail) {
      toast({
        title: 'Erro',
        description: 'Nome e email são obrigatórios.',
        variant: 'destructive',
      });
      return;
    }

    if (!editingUser && !password) {
      toast({
        title: 'Erro',
        description: 'Password é obrigatória para novos utilizadores.',
        variant: 'destructive',
      });
      return;
    }

    if (!token) {
      toast({ title: 'Sessão expirada', description: 'Por favor faz login novamente.', variant: 'destructive' });
      return;
    }

    try {
      let res: Response;

      if (editingUser) {
        // EDIT
        res = await fetch(`${API_BASE}/${editingUser.id}`, {
          method: 'PUT',
          headers: authHeaders(token),
          body: JSON.stringify({
            name,
            email: formEmail,
            password: password || null,
            role,
          }),
        });
      } else {
        // CREATE
        res = await fetch(API_BASE, {
          method: 'POST',
          headers: authHeaders(token),
          body: JSON.stringify({
            name,
            email: formEmail,
            password,
            role,
          }),
        });
      }

      if (!res.ok) {
        const errorBody = await res.text();
        throw new Error(`Erro ${res.status}: ${errorBody}`);
      }

      toast({
        title: editingUser ? 'Utilizador atualizado' : 'Utilizador criado',
        description: `${name} foi ${editingUser ? 'atualizado' : 'criado'} com sucesso.`,
      });

      await loadUsers();
      setModalOpen(false);
    } catch (err: any) {
      toast({
        title: 'Erro ao guardar',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  // -------------------------------
  // TOGGLE ACTIVE (corrigido para endpoint real do backend)
  // -------------------------------
  const handleToggleActive = async (user: User) => {
    const token = getToken();
    if (!token) return;

    const newStatus = !user.ativo;

    try {
      const res = await fetch(`${API_BASE}/${user.id}/status?ativo=${newStatus}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const errorBody = await res.text();
        throw new Error(`Erro ${res.status}: ${errorBody}`);
      }

      toast({
        title: 'Estado atualizado',
        description: `${user.name} está agora ${newStatus ? 'ativo' : 'inativo'}.`,
      });

      await loadUsers();
    } catch (err: any) {
      toast({
        title: 'Erro ao alterar estado',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  // -------------------------------
  // DELETE USER
  // -------------------------------
  const handleDelete = async (user: User) => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE}/${user.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const errorBody = await res.text();
        throw new Error(`Erro ${res.status}: ${errorBody}`);
      }

      toast({
        title: 'Utilizador eliminado',
        description: `${user.name} foi eliminado com sucesso.`,
      });

      await loadUsers();
    } catch (err: any) {
      toast({
        title: 'Erro ao eliminar',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  // -------------------------------
  // ROLE STATS
  // -------------------------------
  const roleStats = {
    total: users.length,
    admin: users.filter(u => u.role === 'ADMIN').length,
    rececao: users.filter(u => u.role === 'RECECAO').length,
    contabilidade: users.filter(u => u.role === 'CONTABILIDADE').length,
    administracao: users.filter(u => u.role === 'ADMINISTRACAO').length,
    limpeza: users.filter(u => u.role === 'LIMPEZA').length,
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestão de Utilizadores</h1>
          <p className="text-muted-foreground">Criar e gerir contas de utilizadores do sistema</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <UserPlus className="w-4 h-4 mr-2" />
          Novo Utilizador
        </Button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{roleStats.total}</p>
                <p className="text-sm text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* USERS TABLE */}
      <Card>
        <CardHeader>
          <CardTitle>Utilizadores do Sistema</CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Data Criação</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    A carregar utilizadores...
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhum utilizador encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>

                    <TableCell>
                      <Badge variant={getRoleBadgeVariant(user.role)}>
                        {getRoleLabel(user.role)}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={user.ativo}
                          onCheckedChange={() => handleToggleActive(user)}
                        />
                        <span className={user.ativo ? 'text-green-600' : 'text-muted-foreground'}>
                          {user.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString('pt-PT')
                        : '—'
                      }
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleOpenModal(user)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        {user.role !== 'ADMIN' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDelete(user)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* MODAL */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {editingUser ? 'Editar Utilizador' : 'Novo Utilizador'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-5 py-4">

            {/* NAME */}
            <div className="grid gap-2">
              <Label htmlFor="name" className="text-base font-medium">Nome Completo *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome do utilizador"
                className="h-11"
              />
            </div>

            {/* EMAIL */}
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-base font-medium">
                <Mail className="w-4 h-4 inline mr-2" />
                Email *
              </Label>
              <Input
                id="email"
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                placeholder="email@residencia.pt"
                className="h-11"
              />
            </div>

            {/* PASSWORD */}
            <div className="grid gap-2">
              <Label htmlFor="password" className="text-base font-medium">
                <Lock className="w-4 h-4 inline mr-2" />
                Password {!editingUser && '*'}
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={editingUser ? 'Deixar vazio para manter atual' : 'Password segura'}
                className="h-11"
              />
            </div>

            {/* ROLE */}
            <div className="grid gap-2">
              <Label className="text-base font-medium">
                <Shield className="w-4 h-4 inline mr-2" />
                Perfil de Acesso *
              </Label>

              <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Selecionar perfil" />
                </SelectTrigger>

                <SelectContent className="z-[200]">
                  <SelectItem value="ADMIN">Administrador - Acesso Total</SelectItem>
                  <SelectItem value="RECECAO">Receção</SelectItem>
                  <SelectItem value="CONTABILIDADE">Contabilidade</SelectItem>
                  <SelectItem value="ADMINISTRACAO">Administração</SelectItem>
                  <SelectItem value="LIMPEZA">Limpeza</SelectItem>
                </SelectContent>
              </Select>
            </div>

          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>

            <Button onClick={handleSave}>
              {editingUser ? 'Guardar Alterações' : 'Criar Utilizador'}
            </Button>
          </DialogFooter>

        </DialogContent>
      </Dialog>

    </div>
  );
}

export default UserManagementView;
