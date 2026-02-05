package com.cencal.sigac.controller;

import com.cencal.sigac.entity.AuditLog;
import com.cencal.sigac.service.AuditService;
import com.cencal.sigac.util.PdfGenerator;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/audit")
@PreAuthorize("hasRole('ADMIN')")
public class AuditController {

    private final AuditService auditService;

    public AuditController(AuditService auditService) {
        this.auditService = auditService;
    }

    @GetMapping
    public List<AuditLog> listar() {
        return auditService.listarTodos();
    }

    @GetMapping("/pdf")
    public ResponseEntity<byte[]> gerarPdf() {
        List<AuditLog> logs = auditService.listarTodos();

        byte[] pdf = PdfGenerator.gerarRelatorioAuditoria(logs);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=relatorio_auditoria.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}