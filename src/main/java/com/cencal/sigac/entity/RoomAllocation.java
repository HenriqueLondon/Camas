package com.cencal.sigac.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

/**
 * Entity para representar a alocação de um aluno a um quarto/cama
 * Tabela: room_allocation
 */
@Entity
@Table(name = "room_allocation")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RoomAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "ativo", nullable = false)
    private Boolean ativo = true;

    @Column(name = "room_id", nullable = false)
    private Integer roomId;

    @Column(name = "bed_id", nullable = false)
    private Integer bedId;

    @Column(name = "student_id", nullable = false)
    private Integer studentId;

    @Column(name = "criado_por", nullable = false)
    private Long criadoPor; // ID do usuário que criou a alocação

    @Column(name = "data_inicio", nullable = false)
    private LocalDateTime dataInicio;

    @Column(name = "data_fim", nullable = false)
    private LocalDateTime dataFim;

    // Relacionamentos opcionais (se quiser carregar dados relacionados)
    // @ManyToOne
    // @JoinColumn(name = "room_id", insertable = false, updatable = false)
    // private Room room;

    // @ManyToOne
    // @JoinColumn(name = "bed_id", insertable = false, updatable = false)
    // private Bed bed;

    // @ManyToOne
    // @JoinColumn(name = "student_id", insertable = false, updatable = false)
    // private Student student;

    // @ManyToOne
    // @JoinColumn(name = "criado_por", insertable = false, updatable = false)
    // private User user;
}