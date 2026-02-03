package com.cencal.sigac.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Entity para representar uma cama (bed) em um quarto
 * Tabela: beds
 */
@Entity
@Table(name = "beds")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Bed {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "room_id", nullable = false)
    private Integer roomId;

    @Column(name = "identificacao", nullable = false, length = 255)
    private String identificacao; // Ex: "101A-A", "101A-B"

    @Column(name = "ocupada", nullable = false)
    private Boolean ocupada = false;

    // Relacionamento com Room (opcional - se quiser carregar o quarto junto)
    // @ManyToOne
    // @JoinColumn(name = "room_id", insertable = false, updatable = false)
    // private Room room;
}