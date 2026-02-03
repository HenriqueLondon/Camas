import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Printer, Download, Calendar, BedDouble, Users } from 'lucide-react';
import { mockRooms, mockStudents } from '@/data/mockData';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';

export function CleaningPdfView() {
  const { toast } = useToast();
  const [lastPrintDate, setLastPrintDate] = useState<string | null>(null);

  // Get rooms with occupancy info
  const roomsWithOccupancy = mockRooms.map(room => {
    const occupants = mockStudents.filter(s => s.quarto_id === room.id && !s.checkout);
    const beds = room.camas.map(bed => {
      const student = occupants.find(s => s.cama_id === bed.id);
      return {
        id: bed.id,
        studentName: student?.nome || null,
        checkoutDate: student?.data_saida || null,
      };
    });
    return {
      ...room,
      beds,
      occupantCount: occupants.length,
    };
  }).filter(room => room.estado !== 'Indisponivel');

  const femaleRooms = roomsWithOccupancy.filter(r => r.tipo === 'Feminino').sort((a, b) => a.numero - b.numero);
  const maleRooms = roomsWithOccupancy.filter(r => r.tipo === 'Masculino').sort((a, b) => a.numero - b.numero);

  const handlePrint = () => {
    const printDate = new Date().toISOString();
    setLastPrintDate(printDate);
    
    // Create print content
    const printContent = document.getElementById('cleaning-print-content');
    if (printContent) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Mapa de Limpeza - ${format(new Date(), 'dd/MM/yyyy', { locale: pt })}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { text-align: center; margin-bottom: 20px; }
              h2 { margin-top: 30px; border-bottom: 2px solid #333; padding-bottom: 5px; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; }
              th, td { border: 1px solid #333; padding: 8px; text-align: left; }
              th { background-color: #f0f0f0; }
              .empty { color: #666; font-style: italic; }
              .header-info { text-align: center; margin-bottom: 20px; color: #666; }
              @media print {
                .no-print { display: none; }
              }
            </style>
          </head>
          <body>
            <h1>Mapa de Ocupação - Residência</h1>
            <p class="header-info">Data: ${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: pt })}</p>
            ${printContent.innerHTML}
          </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
    
    toast({ title: 'PDF gerado', description: 'O documento foi preparado para impressão.' });
  };

  const handleDownload = () => {
    toast({ title: 'Download iniciado', description: 'O ficheiro está a ser gerado...' });
  };

  const RoomTable = ({ rooms, title, color }: { rooms: typeof roomsWithOccupancy; title: string; color: string }) => (
    <div className="mb-8">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span className={`w-3 h-3 rounded-full ${color}`} />
        {title}
      </h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-20">Quarto</TableHead>
            <TableHead>Cama A</TableHead>
            <TableHead>Cama B</TableHead>
            <TableHead>Cama C</TableHead>
            <TableHead className="w-24 text-center">Ocupação</TableHead>
            <TableHead className="w-28">Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rooms.map((room) => (
            <TableRow key={room.id}>
              <TableCell className="font-bold">{room.numero}</TableCell>
              {room.beds.map((bed) => (
                <TableCell key={bed.id}>
                  {bed.studentName ? (
                    <div>
                      <p className="font-medium">{bed.studentName}</p>
                      {bed.checkoutDate && (
                        <p className="text-xs text-muted-foreground">
                          Saída: {format(new Date(bed.checkoutDate), 'dd/MM', { locale: pt })}
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground italic">Vago</span>
                  )}
                </TableCell>
              ))}
              <TableCell className="text-center">
                <Badge variant={room.occupantCount === 0 ? 'outline' : room.occupantCount === 3 ? 'default' : 'secondary'}>
                  {room.occupantCount}/3
                </Badge>
              </TableCell>
              <TableCell>
                <Badge 
                  variant={
                    room.estado === 'Manutencao' ? 'destructive' : 
                    room.estado === 'A_Limpar' ? 'secondary' : 
                    'outline'
                  }
                >
                  {room.estado === 'A_Limpar' ? 'A Limpar' : 
                   room.estado === 'Manutencao' ? 'Manutenção' :
                   room.occupantCount === 0 ? 'Disponível' : 'Ocupado'}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Mapa de Limpeza</h1>
          <p className="text-muted-foreground">
            Gerar PDF com ocupação atual dos quartos para equipa de limpeza
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            Imprimir
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <BedDouble className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{mockRooms.filter(r => r.estado !== 'Indisponivel').length}</p>
                <p className="text-sm text-muted-foreground">Quartos Ativos</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-status-available" />
              <div>
                <p className="text-2xl font-bold">{mockStudents.filter(s => !s.checkout).length}</p>
                <p className="text-sm text-muted-foreground">Ocupantes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <BedDouble className="w-8 h-8 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">
                  {roomsWithOccupancy.filter(r => r.occupantCount === 0).length}
                </p>
                <p className="text-sm text-muted-foreground">Quartos Vagos</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">
                  {lastPrintDate 
                    ? format(new Date(lastPrintDate), 'dd/MM HH:mm', { locale: pt })
                    : 'Nunca'
                  }
                </p>
                <p className="text-sm text-muted-foreground">Última Impressão</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Preview Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Pré-visualização - {format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: pt })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div id="cleaning-print-content">
            <RoomTable rooms={femaleRooms} title="Ala Feminina" color="bg-pink-500" />
            <RoomTable rooms={maleRooms} title="Ala Masculina" color="bg-blue-500" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
