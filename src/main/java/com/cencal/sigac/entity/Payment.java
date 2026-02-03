package com.cencal.sigac.entity;

import com.cencal.sigac.enums.TipoCurso;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(optional = false)
    @JoinColumn(name = "recebido_por", nullable = false)
    private User recebidoPor;

    @Column(nullable = false)
    private Boolean chaveEntregue;

    @Column(name = "data_pagamento", nullable = false)
    private LocalDateTime dataPagamento = LocalDateTime.now();

    @Column
    private String descricao;

    @Column(nullable = false)
    private Boolean pagamentoConfirmado;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoCurso tipoCurso;

    @Column(nullable = false)
    private Double valor;
}
