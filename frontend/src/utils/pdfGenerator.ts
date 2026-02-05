export interface ReceiptData {
  studentName: string;
  studentNif: string;
  roomNumber: string;
  bedId: string;
  course: string;
  stayType: 'Curta' | 'Longa';
  checkInDate: string;
  checkOutDate: string;
  amount: number;
  paymentDate: string;
  receivedBy: string;
  receiptNumber?: string;
  billingName?: string;
  billingNif?: string;
  billingAddress?: string;
}

export interface CleaningRoom {
  numero: string;
  tipo: 'Feminino' | 'Masculino';
  beds: Array<{
    id: string;
    studentName: string | null;
    checkoutDate: string | null;
  }>;
  occupantCount: number;
  estado: string;
}

function generateReceiptNumber(): string {
  const now = new Date();
  return `REC-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
}

const commonStyles = `
  body { font-family: 'Segoe UI', Arial, sans-serif; padding: 30px; color: #333; max-width: 800px; margin: 0 auto; }
  .header { text-align: center; border-bottom: 3px solid #1a365d; padding-bottom: 15px; margin-bottom: 20px; }
  .header h1 { margin: 0; font-size: 24px; color: #1a365d; }
  .header h2 { margin: 5px 0 0; font-size: 14px; color: #666; font-weight: normal; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px; }
  .info-block { padding: 12px; background: #f8f9fa; border-radius: 6px; border: 1px solid #e2e8f0; }
  .info-block h3 { margin: 0 0 8px; font-size: 13px; color: #1a365d; text-transform: uppercase; letter-spacing: 0.5px; }
  .info-block p { margin: 3px 0; font-size: 13px; }
  .info-block .label { color: #666; }
  .info-block .value { font-weight: 600; }
  .amount-box { text-align: center; padding: 20px; margin: 20px 0; background: #ebf8ff; border: 2px solid #1a365d; border-radius: 8px; }
  .amount-box .amount { font-size: 32px; font-weight: 700; color: #1a365d; }
  .amount-box .label { font-size: 12px; color: #666; text-transform: uppercase; margin-top: 5px; }
  .signature { margin-top: 50px; display: flex; justify-content: space-between; }
  .signature-line { width: 200px; text-align: center; }
  .signature-line .line { border-top: 1px solid #333; padding-top: 5px; font-size: 12px; color: #666; }
  .footer { margin-top: 30px; text-align: center; font-size: 11px; color: #999; border-top: 1px solid #eee; padding-top: 10px; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0; }
  th, td { border: 1px solid #d1d5db; padding: 8px 12px; text-align: left; font-size: 13px; }
  th { background: #f1f5f9; font-weight: 600; color: #1a365d; }
  .empty { color: #999; font-style: italic; }
  @media print { body { padding: 15px; } .no-print { display: none; } }
`;

export function generateReceipt(data: ReceiptData): void {
  const receiptNum = data.receiptNumber || generateReceiptNumber();
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const billingSection = data.billingName ? `
    <div class="info-block">
      <h3>Dados de Faturacao</h3>
      <p><span class="label">Nome:</span> <span class="value">${data.billingName}</span></p>
      ${data.billingNif ? `<p><span class="label">NIF:</span> <span class="value">${data.billingNif}</span></p>` : ''}
      ${data.billingAddress ? `<p><span class="label">Morada:</span> <span class="value">${data.billingAddress}</span></p>` : ''}
    </div>
  ` : '';

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Recibo ${receiptNum}</title>
      <style>${commonStyles}</style>
    </head>
    <body>
      <div class="header">
        <h1>RECIBO</h1>
        <h2>Residencia CENCAL</h2>
      </div>

      <div style="display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 13px;">
        <div><strong>Recibo N.:</strong> ${receiptNum}</div>
        <div><strong>Data:</strong> ${data.paymentDate}</div>
      </div>

      <div class="info-grid">
        <div class="info-block">
          <h3>Dados do Formando</h3>
          <p><span class="label">Nome:</span> <span class="value">${data.studentName}</span></p>
          <p><span class="label">NIF:</span> <span class="value">${data.studentNif}</span></p>
          <p><span class="label">Curso:</span> <span class="value">${data.course}</span></p>
        </div>
        <div class="info-block">
          <h3>Dados do Alojamento</h3>
          <p><span class="label">Quarto:</span> <span class="value">${data.roomNumber}</span></p>
          <p><span class="label">Cama:</span> <span class="value">${data.bedId}</span></p>
          <p><span class="label">Tipo:</span> <span class="value">${data.stayType === 'Curta' ? 'Curta Duracao' : 'Longa Duracao'}</span></p>
          <p><span class="label">Periodo:</span> <span class="value">${data.checkInDate} a ${data.checkOutDate}</span></p>
        </div>
        ${billingSection}
      </div>

      <div class="amount-box">
        <div class="amount">${data.amount.toFixed(2)} EUR</div>
        <div class="label">Valor Recebido</div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Descricao</th>
            <th>Tipo</th>
            <th style="text-align:right">Valor</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Alojamento - Quarto ${data.roomNumber}, Cama ${data.bedId}</td>
            <td>${data.stayType === 'Curta' ? 'Curta Duracao' : 'Longa Duracao'}</td>
            <td style="text-align:right; font-weight:600">${data.amount.toFixed(2)} EUR</td>
          </tr>
        </tbody>
      </table>

      <div class="signature">
        <div class="signature-line">
          <div class="line">Recebido por: ${data.receivedBy}</div>
        </div>
        <div class="signature-line">
          <div class="line">Assinatura do Formando</div>
        </div>
      </div>

      <div class="footer">
        Documento emitido por SIGAC - Sistema de Gestao de Alojamento CENCAL
      </div>
    </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.print();
}

export function generateInvoice(data: ReceiptData): void {
  const invoiceNum = `FAT-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(Date.now()).slice(-6)}`;
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const clientName = data.billingName || data.studentName;
  const clientNif = data.billingNif || data.studentNif;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Fatura ${invoiceNum}</title>
      <style>${commonStyles}</style>
    </head>
    <body>
      <div class="header">
        <h1>FATURA</h1>
        <h2>Residencia CENCAL</h2>
      </div>

      <div style="display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 13px;">
        <div><strong>Fatura N.:</strong> ${invoiceNum}</div>
        <div><strong>Data:</strong> ${data.paymentDate}</div>
      </div>

      <div class="info-grid">
        <div class="info-block">
          <h3>Emitente</h3>
          <p><span class="value">Residencia CENCAL</span></p>
          <p><span class="label">Centro de Formacao Profissional</span></p>
        </div>
        <div class="info-block">
          <h3>Cliente</h3>
          <p><span class="label">Nome:</span> <span class="value">${clientName}</span></p>
          <p><span class="label">NIF:</span> <span class="value">${clientNif}</span></p>
          ${data.billingAddress ? `<p><span class="label">Morada:</span> <span class="value">${data.billingAddress}</span></p>` : ''}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Descricao</th>
            <th>Periodo</th>
            <th>Tipo</th>
            <th style="text-align:right">Valor</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Alojamento - Quarto ${data.roomNumber}, Cama ${data.bedId}</td>
            <td>${data.checkInDate} a ${data.checkOutDate}</td>
            <td>${data.stayType === 'Curta' ? 'Curta Duracao' : 'Longa Duracao'}</td>
            <td style="text-align:right">${data.amount.toFixed(2)} EUR</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3" style="text-align:right; font-weight:600">Total</td>
            <td style="text-align:right; font-weight:700; font-size:16px">${data.amount.toFixed(2)} EUR</td>
          </tr>
        </tfoot>
      </table>

      <div style="margin-top:20px; padding:10px; background:#f0fdf4; border:1px solid #86efac; border-radius:6px; text-align:center;">
        <strong>Estado:</strong> Pago
      </div>

      <div class="footer">
        Documento emitido por SIGAC - Sistema de Gestao de Alojamento CENCAL
      </div>
    </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.print();
}

export function generateCleaningMap(rooms: CleaningRoom[], date?: string): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const now = new Date();
  const displayDate = date || now.toLocaleDateString('pt-PT', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const femaleRooms = rooms.filter(r => r.tipo === 'Feminino').sort((a, b) => parseInt(a.numero) - parseInt(b.numero));
  const maleRooms = rooms.filter(r => r.tipo === 'Masculino').sort((a, b) => parseInt(a.numero) - parseInt(b.numero));

  const renderRoomTable = (roomList: CleaningRoom[], title: string) => {
    if (roomList.length === 0) return '';
    return `
      <h2 style="margin-top:25px; border-bottom:2px solid #333; padding-bottom:5px;">${title}</h2>
      <table>
        <thead>
          <tr>
            <th style="width:70px">Quarto</th>
            <th>Cama A</th>
            <th>Cama B</th>
            <th>Cama C</th>
            <th style="width:80px; text-align:center">Ocupacao</th>
            <th style="width:100px">Estado</th>
          </tr>
        </thead>
        <tbody>
          ${roomList.map(room => `
            <tr>
              <td style="font-weight:700">${room.numero}</td>
              ${room.beds.map(bed => `
                <td>${bed.studentName
                  ? `<strong>${bed.studentName}</strong>${bed.checkoutDate ? `<br/><small style="color:#666">Saida: ${bed.checkoutDate}</small>` : ''}`
                  : '<span class="empty">Vago</span>'}</td>
              `).join('')}
              ${room.beds.length < 3 ? Array(3 - room.beds.length).fill('<td class="empty">Vago</td>').join('') : ''}
              <td style="text-align:center; font-weight:600">${room.occupantCount}/3</td>
              <td>${room.estado === 'Indisponivel' || room.estado === 'INDISPONIVEL' ? 'Indisponivel' :
                     room.estado === 'Manutencao' || room.estado === 'MANUTENCAO' ? 'Manutencao' :
                     room.occupantCount === 0 ? 'Disponivel' : 'Ocupado'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  };

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Mapa de Limpeza - ${displayDate}</title>
      <style>
        ${commonStyles}
        h2 { color: #1a365d; font-size: 16px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Mapa de Limpeza - Residencia</h1>
        <h2>${displayDate}</h2>
      </div>

      ${renderRoomTable(femaleRooms, 'Ala Feminina')}
      ${renderRoomTable(maleRooms, 'Ala Masculina')}

      <div class="footer">
        Impresso em ${now.toLocaleDateString('pt-PT')} as ${now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })} - SIGAC
      </div>
    </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.print();
}
