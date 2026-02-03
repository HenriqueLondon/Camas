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
import { Edit, Lock, Mail, Shield, UserPlus, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { User } from '@/types/User';
import { Role, getRoleBadgeVariant, getRoleLabel } from '@/types/Role';
import { useAuth } from '@/contexts/AuthContext';

type BackendUser = {
  id: number;
  name: string;
  email: string;
  ativo: boolean;
  role: Role;
  createdAt: string;
};

function UserManagementView() {
  const { toast } = useToast();
  const { updateUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [name, setName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(Role.RECECAO);

  // -------------------------------
  // HELPER: obtém token fresco do localStorage
  // -------------------------------
  const getToken = (): string | null => localStorage.getItem('token');

  // -------------------------------
  // LOAD USERS
  // -------------------------------
  const loadUsers = async () => {
    const token = getToken();

    if (!token) {
      console.warn('⚠️ Token não encontrado no localStorage');
      toast({
        title: 'Sessão expirada',
        description: 'Por favor faz login novamente.',
        variant: 'destructive',
      });
      return;
    }

    try {
      console.log('🔍 Chamada GET /api/users com token:', token.substring(0, 30) + '...');

      const response = await fetch('http://localhost:8080/api/users', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log('📨 Response status:', response.status);

      if (!response.ok) {
        const errorBody = await response.text();
        console.error('❌ Erro da API:', errorBody);
        throw new Error(`Erro ${response.status}: ${errorBody}`);
      }

      const data: BackendUser[] = await response.json();
      console.log('✅ Utilizadores carregados:', data.length);
      setUsers(data);
    } catch (err: any) {
      toast({
        title: 'Erro',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  // -------------------------------
  // USEEFFECT — sem referências quebradas
  // -------------------------------
  useEffect(() => {
    console.log('🚀 useEffect iniciado — a carregar utilizadores...');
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
        description: 'Nome e email são obrigatórios',
        variant: 'destructive',
      });
      return;
    }

    if (!token) {
      toast({ title: 'Sessão expirada', description: 'Por favor faz login novamente.', variant: 'destructive' });
      return;
    }

    try {
      if (editingUser) {
        const res = await fetch(`http://localhost:8080/api/users/${editingUser.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name,
            email: formEmail,
            password: password || null,
            role,
          }),
        });
        console.log('📨 PUT response:', res.status);
      } else {
        const res = await fetch('http://localhost:8080/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name,
            email: formEmail,
            password,
            role,
          }),
        });
        console.log('📨 POST response:', res.status);
      }

      await loadUsers();
      setModalOpen(false);
    } catch (err: any) {
      toast({
        title: 'Erro',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  // -------------------------------
  // TOGGLE ACTIVE
  // -------------------------------
  const handleToggleActive = async (userId: number) => {
    const token = getToken();
    if (!token) return;

    try {
      await fetch(`http://localhost:8080/api/users/${userId}/toggle`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      await loadUsers();
    } catch (err: any) {
      toast({
        title: 'Erro',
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
        <Card><CardContent className="pt-4"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-primary/10"><Users className="w-5 h-5 text-primary"/></div><div><p className="text-2xl font-bold">{roleStats.total}</p><p className="text-sm text-muted-foreground">Total</p></div></div></CardContent></Card>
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
              {users.map((user) => (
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
                        onCheckedChange={() => handleToggleActive(user.id)}
                      />
                      <span className={user.ativo ? 'text-green-600' : 'text-muted-foreground'}>
                        {user.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    {new Date(user.createdAt).toLocaleDateString('pt-PT')}
                  </TableCell>

                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleOpenModal(user)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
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

                <SelectContent>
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