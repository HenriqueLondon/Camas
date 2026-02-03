package com.cencal.sigac.service;

import com.cencal.sigac.entity.AuditLog;
import com.cencal.sigac.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    // Guardar log de auditoria
    public AuditLog registarAcao(
            Integer userId,
            String acao,
            String tabela,
            Integer registoId,
            String detalhes
    ) {
        AuditLog log = new AuditLog();
        log.setUserId(userId);
        log.setAcao(acao);
        log.setTabela(tabela);
        log.setRegistoId(registoId);
        log.setDetalhes(detalhes);
        log.setCreatedAt(LocalDateTime.now());

        return auditLogRepository.save(log);
    }

    // Listar tudo
    public List<AuditLog> listarTodos() {
        return auditLogRepository.findAll();
    }

    // Filtro por utilizador
    public List<AuditLog> listarPorUtilizador(Integer userId) {
        return auditLogRepository.findByUserId(userId);
    }

    // Filtro por datas
    public List<AuditLog> listarPorPeriodo(
            LocalDateTime inicio,
            LocalDateTime fim
    ) {
        return auditLogRepository.findByCreatedAtBetween(inicio, fim);
    }
}
