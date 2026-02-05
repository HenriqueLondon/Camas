import { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Printer, Calendar, BedDouble, Users } from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { roomApi, bedApi, allocationApi, studentApi } from '@/api';
import { ApiRoom, ApiBed, ApiAllocation, ApiStudent } from '@/types';
import { generateCleaningMap, CleaningRoom } from '@/utils/pdfGenerator';

export function CleaningPdfView() {
  const { toast } = useToast();
  const { user } = useAuth();
  const canPrint = user?.role === 'ADMIN' || user?.role === 'ADMINISTRACAO';
  const [lastPrintDate, setLastPrintDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [apiRooms, setApiRooms] = useState<ApiRoom[]>([]);
  const [apiBeds, setApiBeds] = useState<ApiBed[]>([]);
  const [apiAllocations, setApiAllocations] = useState<ApiAllocation[]>([]);
  const [apiStudents, setApiStudents] = useState<ApiStudent[]>([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [roomsData, bedsData, allocData, studentsData] = await Promise.all([
        roomApi.getAll(),
        bedApi.getAll(),
        allocationApi.getActive(),
        studentApi.getAll(),
      ]);
      setApiRooms(roomsData);
      setApiBeds(bedsData);
      setApiAllocations(allocData);
      setApiStudents(studentsData);
    } catch (error: any) {
      console.error('Erro ao carregar dados:', error);
      toast({
        title: 'Erro',
        description: 'Nao foi possivel carregar os dados.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Build room data with occupancy info
  const roomsWithOccupancy = useMemo(() => {
    return apiRooms
      .filter(r => r.estado !== 'INDISPONIVEL')
      .map(room => {
        const roomBeds = apiBeds.filter(b => b.roomId === room.id);
        const roomAllocations = apiAllocations.filter(a => a.roomId === room.id && a.ativo);

        const beds = roomBeds.map(bed => {
          const allocation = roomAllocations.find(a => a.bedId === bed.id);
          const student = allocation ? apiStudents.find(s => s.id === allocation.studentId) : null;
          const letter = bed.identificacao.split('-').pop() || 'A';
          return {
            id: letter,
            studentName: student?.nome || null,
            checkoutDate: student?.check_out ? student.check_out.split('T')[0] : null,
          };
        });

        // Pad to 3 beds
        while (beds.length < 3) {
          beds.push({ id: String.fromCharCode(65 + beds.length), studentName: null, checkoutDate: null });
        }

        return {
          numero: room.numero,
          tipo: room.genero === 'F' ? 'Feminino' as const : 'Masculino' as const,
          beds,
          occupantCount: roomAllocations.length,
          estado: room.estado,
        };
      });
  }, [apiRooms, apiBeds, apiAllocations, apiStudents]);

  const femaleRooms = useMemo(() =>
    roomsWithOccupancy.filter(r => r.tipo === 'Feminino').sort((a, b) => parseInt(a.numero) - parseInt(b.numero)),
    [roomsWithOccupancy]
  );
  const maleRooms = useMemo(() =>
    roomsWithOccupancy.filter(r => r.tipo === 'Masculino').sort((a, b) => parseInt(a.numero) - parseInt(b.numero)),
    [roomsWithOccupancy]
  );

  const totalActiveRooms = roomsWithOccupancy.length;
  const totalOccupants = roomsWithOccupancy.reduce((sum, r) => sum + r.occupantCount, 0);
  const emptyRooms = roomsWithOccupancy.filter(r => r.occupantCount === 0).length;

  const handlePrint = () => {
    const printDate = new Date().toISOString();
    setLastPrintDate(printDate);

    const cleaningRooms: CleaningRoom[] = roomsWithOccupancy.map(r => ({
      numero: r.numero,
      tipo: r.tipo,
      beds: r.beds,
      occupantCount: r.occupantCount,
      estado: r.estado,
    }));

    generateCleaningMap(cleaningRooms);
    toast({ title: 'PDF gerado', description: 'O documento foi preparado para impressao.' });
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
            <TableHead className="w-24 text-center">Ocupacao</TableHead>
            <TableHead className="w-28">Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rooms.map((room) => (
            <TableRow key={room.numero}>
              <TableCell className="font-bold">{room.numero}</TableCell>
              {room.beds.map((bed, idx) => (
                <TableCell key={idx}>
                  {bed.studentName ? (
                    <div>
                      <p className="font-medium">{bed.studentName}</p>
                      {bed.checkoutDate && (
                        <p className="text-xs text-muted-foreground">
                          Saida: {new Date(bed.checkoutDate).toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit' })}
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
                    room.estado === 'MANUTENCAO' ? 'destructive' :
                    'outline'
                  }
                >
                  {room.estado === 'MANUTENCAO' ? 'Manutencao' :
                   room.occupantCount === 0 ? 'Disponivel' : 'Ocupado'}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">A carregar mapa de limpeza...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Mapa de Limpeza</h1>
          <p className="text-muted-foreground">
            Gerar PDF com ocupacao atual dos quartos para equipa de limpeza
          </p>
        </div>
        {canPrint && (
          <div className="flex gap-2">
            <Button onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" />
              Imprimir
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <BedDouble className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{totalActiveRooms}</p>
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
                <p className="text-2xl font-bold">{totalOccupants}</p>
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
                <p className="text-2xl font-bold">{emptyRooms}</p>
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
                <p className="text-sm text-muted-foreground">Ultima Impressao</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Pre-visualizacao - {format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: pt })}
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
