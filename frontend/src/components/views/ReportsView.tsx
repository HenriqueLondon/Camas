import { useState, useEffect, useCallback } from 'react';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Euro, Users, TrendingUp, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { paymentApi, studentApi } from '@/api';
import { ApiPayment, ApiStudent } from '@/types';

export function ReportsView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [payments, setPayments] = useState<ApiPayment[]>([]);
  const [students, setStudents] = useState<ApiStudent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [paymentsData, studentsData] = await Promise.all([
        paymentApi.getAll(),
        studentApi.getAll(),
      ]);
      setPayments(paymentsData);
      setStudents(studentsData);
    } catch (error: any) {
      console.error('Erro ao carregar relatorios:', error);
      toast({
        title: 'Erro',
        description: 'Nao foi possivel carregar os dados financeiros.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const confirmedRevenue = payments
    .filter(p => p.pagamentoConfirmado)
    .reduce((acc, p) => acc + p.valor, 0);

  const pendingRevenue = payments
    .filter(p => !p.pagamentoConfirmado)
    .reduce((acc, p) => acc + p.valor, 0);

  const totalStudents = students.length;
  const longStayCount = students.filter(s => s.tipo_curso === 'LONGA').length;
  const shortStayCount = students.filter(s => s.tipo_curso === 'CURTA').length;

  const confirmedCount = payments.filter(p => p.pagamentoConfirmado).length;
  const pendingCount = payments.filter(p => !p.pagamentoConfirmado).length;

  const shortStayRevenue = payments
    .filter(p => p.tipoCurso === 'CURTA')
    .reduce((acc, p) => acc + p.valor, 0);

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">A carregar relatorios...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Relatorios Financeiros</h1>
        <p className="text-muted-foreground">Visao geral das receitas e estatisticas</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Receita Confirmada"
          value={`${confirmedRevenue.toFixed(2)} EUR`}
          subtitle="Pagamentos recebidos"
          icon={Euro}
          variant="success"
        />
        <StatsCard
          title="Receita Pendente"
          value={`${pendingRevenue.toFixed(2)} EUR`}
          subtitle="Aguardando pagamento"
          icon={TrendingUp}
          variant="warning"
        />
        <StatsCard
          title="Total Formandos"
          value={totalStudents}
          subtitle={`${longStayCount} longa duracao`}
          icon={Users}
          variant="info"
        />
        <StatsCard
          title="Total Pagamentos"
          value={payments.length}
          subtitle={`${confirmedCount} confirmados`}
          icon={FileText}
          variant="default"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Receita por Tipo de Estadia</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-sm font-medium">Curta Duracao ({shortStayCount} formandos)</span>
                </div>
                <span className="font-semibold">{shortStayRevenue.toFixed(2)} EUR</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-status-available" />
                  <span className="text-sm font-medium">Longa Duracao ({longStayCount} formandos)</span>
                </div>
                <span className="font-semibold text-muted-foreground">0.00 EUR (Isento)</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Estado dos Pagamentos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-status-available" />
                  <span className="text-sm font-medium">Confirmados</span>
                </div>
                <span className="font-semibold">{confirmedCount} pagamentos</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-status-cleaning" />
                  <span className="text-sm font-medium">Pendentes</span>
                </div>
                <span className="font-semibold">{pendingCount} pagamentos</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Payments Table */}
      {payments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pagamentos Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {payments.slice(0, 10).map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{payment.student?.nome || 'Desconhecido'}</p>
                    <p className="text-sm text-muted-foreground">
                      {payment.tipoCurso === 'CURTA' ? 'Curta Duracao' : 'Longa Duracao'}
                      {payment.dataPagamento && ` - ${new Date(payment.dataPagamento).toLocaleDateString('pt-PT')}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">{payment.valor.toFixed(2)} EUR</span>
                    <Badge variant={payment.pagamentoConfirmado ? 'default' : 'destructive'}>
                      {payment.pagamentoConfirmado ? 'Pago' : 'Pendente'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
