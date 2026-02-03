package com.cencal.sigac.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Column(nullable = false, length = 100)
    private String acao;

    @Column(nullable = false, length = 100)
    private String tabela;

    @Column(name = "registo_id", nullable = false)
    private Integer registoId;

    @Column(columnDefinition = "TEXT")
    private String detalhes;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

}