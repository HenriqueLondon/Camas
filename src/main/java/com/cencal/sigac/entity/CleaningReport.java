package com.cencal.sigac.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "cleaning_reports")
public class CleaningReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "room_id", nullable = false)
    private Rooms rooms;

    @Column(nullable = false)
    private String descricao;

    @Column(name = "alteracao_detectada", nullable = false)
    private Boolean alteracaoDetectada = false;

    @Column(name = "pdf_gerado", nullable = false)
    private Boolean pdfGerado = false;
}
