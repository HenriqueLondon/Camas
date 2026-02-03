package com.cencal.sigac.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Entity para representar dados adicionais de recepção do aluno
 * Tabela: reception_data
 */
@Entity
@Table(name = "reception_data")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReceptionData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "student_id", nullable = false, unique = true)
    private Integer studentId;

    @Column(name = "telefone", length = 255)
    private String telefone;

    @Column(name = "nif_aluno", length = 255)
    private String nifAluno;

    @Column(name = "morada_aluno", length = 255)
    private String moradaAluno;

    @Column(name = "nif_faturacao", length = 255)
    private String nifFaturacao;

    @Column(name = "nome_faturacao", length = 255)
    private String nomeFaturacao;

    @Column(name = "morada_faturacao", length = 255)
    private String moradaFaturacao;

    @Column(name = "observacoes", length = 255)
    private String observacoes;

    // Relacionamento opcional
    // @OneToOne
    // @JoinColumn(name = "student_id", insertable = false, updatable = false)
    // private Student student;
}