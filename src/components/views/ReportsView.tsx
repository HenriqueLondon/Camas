import { StatsCard } from '@/components/dashboard/StatsCard';
import { mockStudents, mockHistory } from '@/data/mockData';
import { Euro, Users, TrendingUp, FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function ReportsView() {
  const totalRevenue = mockStudents
    .filter(s => s.pagamento_confirmado)
    .reduce((acc, s) => acc + s.valor, 0);

  const pendingRevenue = mockStudents
    .filter(s => !s.pagamento_confirmado && s.tipo_estadia === 'Curta')
    .reduce((acc, s) => acc + s.valor, 0);

  const historicalRevenue = mockHistory.reduce((acc, h) => acc + h.valor_pago, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Relatórios Financeiros</h1>
          <p className="text-muted-foreground">
            Visão geral das receitas e estatísticas
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar PDF
          </Button>
          <Button variant="outline">
            <FileText className="w-4 h-4 mr-2" />
            Exportar Excel
          </Button>
        </div>
      </div>

      {/* Financial Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Receita Confirmada"
          value={`€${totalRevenue.toFixed(2)}`}
          subtitle="Pagamentos recebidos"
          icon={Euro}
          variant="success"
        />
        <StatsCard
          title="Receita Pendente"
          value={`€${pendingRevenue.toFixed(2)}`}
          subtitle="Aguardando pagamento"
          icon={TrendingUp}
          variant="warning"
        />
        <StatsCard
          title="Total Formandos"
          value={mockStudents.length}
          subtitle={`${mockStudents.filter(s => s.tipo_estadia === 'Longa').length} longa duração`}
          icon={Users}
          variant="info"
        />
        <StatsCard
          title="Receita Histórica"
          value={`€${historicalRevenue.toFixed(2)}`}
          subtitle="Últimos 2 meses"
          icon={FileText}
          variant="default"
        />
      </div>

      {/* Revenue Breakdown */}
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
                  <span className="text-sm font-medium">Curta Duração</span>
                </div>
                <span className="font-semibold">
                  €{mockStudents.filter(s => s.tipo_estadia === 'Curta').reduce((acc, s) => acc + s.valor, 0).toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-status-available" />
                  <span className="text-sm font-medium">Longa Duração</span>
                </div>
                <span className="font-semibold text-muted-foreground">€0.00 (Isento)</span>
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
                <span className="font-semibold">
                  {mockStudents.filter(s => s.pagamento_confirmado).length} formandos
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-status-cleaning" />
                  <span className="text-sm font-medium">Pendentes</span>
                </div>
                <span className="font-semibold">
                  {mockStudents.filter(s => !s.pagamento_confirmado).length} formandos
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
