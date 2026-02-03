import { mockHistory } from '@/data/mockData';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, Calendar } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

export function HistoryView() {
  const [search, setSearch] = useState('');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Histórico</h1>
        <p className="text-muted-foreground">
          Registo de estadias dos últimos 2 meses
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar histórico..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* History Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">ID Formando</TableHead>
              <TableHead className="font-semibold">Quarto</TableHead>
              <TableHead className="font-semibold">Tipo Estadia</TableHead>
              <TableHead className="font-semibold">Entrada</TableHead>
              <TableHead className="font-semibold">Saída</TableHead>
              <TableHead className="font-semibold">Valor Pago</TableHead>
              <TableHead className="font-semibold text-center">Check-in</TableHead>
              <TableHead className="font-semibold text-center">Check-out</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockHistory.map((record, index) => (
              <TableRow 
                key={record.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <TableCell>
                  <code className="px-2 py-1 rounded bg-muted text-sm">
                    {record.student_id}
                  </code>
                </TableCell>
                <TableCell>
                  <span className="text-primary font-medium">
                    Q{record.quarto_id.split('-')[1]}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant={record.tipo_estadia === 'Longa' ? 'default' : 'secondary'}>
                    {record.tipo_estadia}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {new Date(record.data_entrada).toLocaleDateString('pt-PT')}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {new Date(record.data_saida).toLocaleDateString('pt-PT')}
                  </div>
                </TableCell>
                <TableCell className="font-semibold">
                  €{record.valor_pago.toFixed(2)}
                </TableCell>
                <TableCell className="text-center">
                  {record.checkin ? (
                    <Badge variant="default" className="bg-status-available">✓</Badge>
                  ) : (
                    <Badge variant="secondary">✗</Badge>
                  )}
                </TableCell>
                <TableCell className="text-center">
                  {record.checkout ? (
                    <Badge variant="default" className="bg-status-available">✓</Badge>
                  ) : (
                    <Badge variant="secondary">✗</Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {mockHistory.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  Nenhum registo encontrado
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
