import {useEffect, useState} from 'react';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Badge} from '@/components/ui/badge';
import {Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@/components/ui/table';
import {Switch} from '@/components/ui/switch';
import {Edit, Lock, Mail, Shield, UserPlus, Users} from 'lucide-react';
import {useToast} from '@/hooks/use-toast';
import {User} from "@/types/User";
import {Role} from "@/types/Role";
import { useAuth } from '@/contexts/AuthContext';

type UIUser = User & {
    createdAt: string;
};

type BackendUser = {
    id: number;
    username: string;
    email: string;
    password: string;
    ativo: 0 | 1;
    role: Role;
};

export const getRoleBadgeVariant = (role: Role) => {
    let role = role.toISOString();
    switch (role) {
        case 'ADMIN':
            return 'destructive';
        case 'RECECAO':
            return 'default';
        case 'CONTABILIDADE':
            return 'secondary';
        case 'ADMINISTRACAO':
            return 'outline';
        case 'LIMPEZA':
            return 'outline';
        default:
            return 'default';
    }
};

const getRoleLabel = (role: Role) => {
    switch (role) {
        case 'ADMIN':
            return 'Administrador';
        case 'RECECAO':
            return 'Receção';
        case 'CONTABILIDADE':
            return 'Contabilidade';
        case 'ADMINISTRACAO':
            return 'Administração';
        case 'LIMPEZA':
            return 'Limpeza';
        default:
            return 'UNDEFINED';
    }
};

export async function getAllUsers(id: number, username: string, token: string): Promise<BackendUser[]> {
    if (!token && !username) {
        throw new Error("Token ou Nome de Utilizador não encontrado");
    }

    const response = await fetch(
        `http://localhost:8080/api/user/${id}/users`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                token,
                username,
            }),
        }
    );

    if (!response.ok) {
        throw new Error("Erro ao obter utilizadores");
    }

    return await response.json();
}

function UserManagementView() {
    const {toast} = useToast();
    const [users, setUsers] = useState<UIUser[]>([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UIUser | null>(null);
    const { updateUser } = useAuth();

    // Form state
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<Role>(Role.RECECAO);
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [username, setUsername] = useState(localStorage.getItem("username"));
    const [id, setUserId] = useState(localStorage.getItem("user_id"));

    // 🔄 FETCH USERS
    useEffect(() => {
        async function loadUsers() {
            try {
                if (!username) throw new Error("Username não encontrado");
                if (!id) throw new Error("User Id não encontrado");

                const data = await getAllUsers(parseInt(id), username, token);

                const normalized: UIUser[] = data.map(u => ({
                    ...u,
                    ativo: u.ativo === 1,
                    createdAt: new Date().toISOString().split("T")[0],
                }));

                setUsers(normalized);
            } catch (err: any) {
                toast({
                    title: "Erro",
                    description: err.message,
                    variant: "destructive",
                });
            }
        }

        loadUsers();
    }, []);

    const handleOpenModal = (user?: UIUser) => {
        if (user) {
            setEditingUser(user);
            // @ts-ignore
            setName(user.username);
            setEmail(user.email);
            setRole(user.role);
            setPassword('');
        } else {
            setEditingUser(null);
            setName('');
            setEmail('');
            setRole(Role.RECECAO);
            setPassword('');
        }
        setModalOpen(true);
    };

    const handleSave = async () => {
        if (!name || !email) {
            toast({
                title: "Erro",
                description: "Nome e email são obrigatórios",
                variant: "destructive",
            });
            return;
        }

        if (editingUser) {
            const response = await fetch(
                `http://localhost:8080/api/user/save`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": token,
                        "Username": localStorage.getItem("username"),
                        "X-Admin-Id": localStorage.getItem("user_id")
                    },
                    body: JSON.stringify({
                        token: localStorage.getItem("token"),
                        username: localStorage.getItem("username"),
                        idTarget: editingUser.id,
                        passwordTarget: password || null,
                        usernameTarget: name,
                        emailTarget: email,
                        roleTarget: role,
                        ativoTarget: users.find(u => u.id === editingUser.id)?.ativo ? 1 : 0
                    }),
                }
            );
            const data = await response.json();
            const username = data.username;
            setUsers(prev => prev.map(u =>
                u.id === data.id
                    ? { ...u, username, email, role }
                    : u
            ));
            updateUser(data);
        } else {
            const response = await fetch(
                `http://localhost:8080/api/user/createUser`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": token,
                        "Username": username,
                        "X-Admin-Id": String(id)
                    },
                    body: JSON.stringify({
                        password: password || null,
                        username: name,
                        email: email,
                        role: role
                    }),
                }
            );
            if (response.json() != null)
            {
                if (!username) throw new Error("Username não encontrado");
                if (!id) throw new Error("User Id não encontrado");

                const data = await getAllUsers(parseInt(id), username, token);

                const normalized: UIUser[] = data.map(u => ({
                    ...u,
                    ativo: u.ativo === 1,
                    createdAt: new Date().toISOString().split("T")[0],
                }));

                setUsers(normalized);
            }
        }
        setModalOpen(false);
    };

    // = async (id: number) =>
    const handleToggleActive = async (targetid: number) => {
        const targetUser = users.find(u => u.id === targetid);

        if (!targetUser) return;

        const response = await fetch(
            `http://localhost:8080/api/user/changeActive`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token,
                    "Username": username,
                    "X-Admin-Id": String(id)
                },
                body: JSON.stringify({
                    idTarget: targetid,
                    ativoTarget: targetUser.ativo ? 0 : 1
                }),
            }
        );
        setUsers(prev =>
            prev.map(u =>
                u.id === targetid ? { ...u, ativo: !u.ativo } : u
            )
        );
    };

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
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Gestão de Utilizadores</h1>
                    <p className="text-muted-foreground">
                        Criar e gerir contas de utilizadores do sistema
                    </p>
                </div>
                <Button onClick={() => handleOpenModal()}>
                    <UserPlus className="w-4 h-4 mr-2"/>
                    Novo Utilizador
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <Card>
                    <CardContent className="pt-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10">
                                <Users className="w-5 h-5 text-primary"/>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{roleStats.total}</p>
                                <p className="text-sm text-muted-foreground">Total</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <Card>
                    <CardContent className="pt-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-role-admin/10">
                                <Shield className="w-5 h-5 text-role-admin"/>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{roleStats.admin}</p>
                                <p className="text-sm text-muted-foreground">Admin</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-role-rececao/10">
                                <Users className="w-5 h-5 text-role-rececao"/>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{roleStats.rececao}</p>
                                <p className="text-sm text-muted-foreground">Receção</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-role-contabilidade/10">
                                <Users className="w-5 h-5 text-role-contabilidade"/>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{roleStats.contabilidade}</p>
                                <p className="text-sm text-muted-foreground">Contabilidade</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-role-rececao/10">
                                <Users className="w-5 h-5 text-role-rececao"/>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{roleStats.limpeza}</p>
                                <p className="text-sm text-muted-foreground">Limpeza</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-role-rececao/10">
                                <Users className="w-5 h-5 text-role-rececao"/>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{roleStats.administracao}</p>
                                <p className="text-sm text-muted-foreground">Administração</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Users Table */}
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
                                    <TableCell className="font-medium">{user.username}</TableCell>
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
                                                disabled={
                                                    user.id == 1 &&
                                                    users.filter(u => u.ativo && u.email == "admin.cencal@cencal.pt" || u.id == 1).length <= 1
                                                }
                                            />
                                            <span className={Boolean(user.ativo) ? 'text-green-600' : 'text-muted-foreground'}>
                                                {Boolean(user.ativo) ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{user.createdAt}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" onClick={() => handleOpenModal(user)}>
                                            <Edit className="w-4 h-4"/>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Create/Edit Modal */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl">
                            {editingUser ? 'Editar Utilizador' : 'Novo Utilizador'}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="grid gap-5 py-4">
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

                        <div className="grid gap-2">
                            <Label htmlFor="email" className="text-base font-medium">
                                <Mail className="w-4 h-4 inline mr-2"/>
                                Email *
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="email@residencia.pt"
                                className="h-11"
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password" className="text-base font-medium">
                                <Lock className="w-4 h-4 inline mr-2"/>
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

                        <div className="grid gap-2">
                            <Label className="text-base font-medium">
                                <Shield className="w-4 h-4 inline mr-2"/>
                                Perfil de Acesso *
                            </Label>
                            <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                                <SelectTrigger className="h-11">
                                    <SelectValue placeholder="Selecionar perfil"/>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ADMIN">Administrador - Acesso Total</SelectItem>
                                    <SelectItem value="RECECAO">Receção - Check-in e Gestão Diária</SelectItem>
                                    <SelectItem value="CONTABILIDADE">Contabilidade - Relatórios e
                                        Faturação</SelectItem>
                                    <SelectItem value="ADMINISTRACAO">Administração</SelectItem>
                                    <SelectItem value="LIMPEZA">Limpeza - Higienização de Espaços</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Permissions Info */}
                        <div className="p-4 bg-muted/50 rounded-lg">
                            <p className="text-sm font-medium mb-2">Permissões do perfil:</p>
                            <ul className="text-sm text-muted-foreground space-y-1">
                                {role === 'ADMIN' && (
                                    <>
                                        <li>• Criar e gerir utilizadores</li>
                                        <li>• Gestão completa de alunos e quartos</li>
                                        <li>• Acesso a todos os relatórios</li>
                                        <li>• Imprimir PDFs para limpeza</li>
                                    </>
                                )}
                                {role === 'RECECAO' && (
                                    <>
                                        <li>• Fazer check-in de alunos</li>
                                        <li>• Confirmar pagamentos e entregas de chave</li>
                                        <li>• Preencher dados em falta</li>
                                        <li>• Consultar informações diárias</li>
                                    </>
                                )}
                                {role === 'CONTABILIDADE' && (
                                    <>
                                        <li>• Consultar dados de faturação</li>
                                        <li>• Gerar relatórios por período</li>
                                        <li>• Exportar dados em PDF/Excel</li>
                                        <li>• Pesquisar por NIF/curso/datas</li>
                                    </>
                                )}
                                {role === 'ADMINISTRACAO' && (
                                    <>
                                        <li>• Consultar dados</li>
                                    </>
                                )}
                                {role === 'LIMPEZA' && (
                                    <>
                                        <li>• Consultar limpezas</li>
                                    </>
                                )}
                            </ul>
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

export default UserManagementView
