package com.cencal.sigac.repository;

import com.cencal.sigac.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Integer> { // MUDADO para Integer

    List<AuditLog> findByUserId(Integer userId);

    List<AuditLog> findByCreatedAtBetween(LocalDateTime inicio, LocalDateTime fim);

    // Combinação user + intervalo de datas
    List<AuditLog> findByUserIdAndCreatedAtBetween(Integer userId, LocalDateTime inicio, LocalDateTime fim);

    // Pesquisar por ação ou tabela
    List<AuditLog> findByAcaoContainingIgnoreCase(String acao);

    List<AuditLog> findByTabelaContainingIgnoreCase(String tabela);
}