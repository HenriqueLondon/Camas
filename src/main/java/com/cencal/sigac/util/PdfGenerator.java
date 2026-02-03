package com.cencal.sigac.util;// Pacotes do iText
import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Element;
import com.itextpdf.text.Font;
import com.itextpdf.text.PageSize;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;

// Pacotes Java padrão
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

// Pacote da sua entity
import com.cencal.sigac.entity.AuditLog;


public class PdfGenerator {

    private static final DateTimeFormatter FORMATTER =
            DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    public static byte[] gerarRelatorioAuditoria(List<AuditLog> logs) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate());
            PdfWriter.getInstance(document, out);
            document.open();

            adicionarCabecalho(document);
            adicionarTabela(document, logs);

            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar relatório de auditoria", e);
        }
    }

    private static void adicionarCabecalho(Document document) throws DocumentException {
        Font tituloFont = new Font(Font.FontFamily.HELVETICA, 16, Font.BOLD);
        Font infoFont = new Font(Font.FontFamily.HELVETICA, 10);

        Paragraph titulo = new Paragraph("Relatório de Auditoria", tituloFont);
        titulo.setAlignment(Element.ALIGN_CENTER);
        document.add(titulo);

        document.add(new Paragraph(" "));
        document.add(new Paragraph("Gerado em: " +
                FORMATTER.format(java.time.LocalDateTime.now()), infoFont));
        document.add(new Paragraph(" "));
    }

    private static void adicionarTabela(Document document, List<AuditLog> logs)
            throws DocumentException {

        PdfPTable table = new PdfPTable(6);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{2, 3, 3, 2, 4, 3});

        adicionarCabecalhoTabela(table);

        for (AuditLog log : logs) {
            table.addCell(String.valueOf(log.getUserId()));
            table.addCell(log.getAcao());
            table.addCell(log.getTabela());
            table.addCell(String.valueOf(log.getRegistoId()));
            table.addCell(log.getDetalhes() != null ? log.getDetalhes() : "");
            table.addCell(FORMATTER.format(log.getCreatedAt()));
        }

        document.add(table);
    }

    private static void adicionarCabecalhoTabela(PdfPTable table) {
        Font font = new Font(Font.FontFamily.HELVETICA, 11, Font.BOLD);
        BaseColor bg = BaseColor.LIGHT_GRAY;

        adicionarCelulaHeader(table, "Utilizador", font, bg);
        adicionarCelulaHeader(table, "Ação", font, bg);
        adicionarCelulaHeader(table, "Tabela", font, bg);
        adicionarCelulaHeader(table, "Registo ID", font, bg);
        adicionarCelulaHeader(table, "Detalhes", font, bg);
        adicionarCelulaHeader(table, "Data/Hora", font, bg);
    }

    private static void adicionarCelulaHeader(PdfPTable table, String texto, Font font, BaseColor bg) {
        PdfPCell cell = new PdfPCell(new Phrase(texto, font));
        cell.setBackgroundColor(bg);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        table.addCell(cell);
    }
}
