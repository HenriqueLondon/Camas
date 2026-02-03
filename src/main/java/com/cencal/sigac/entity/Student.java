/*
@ katherine
 */
package com.cencal.sigac.entity;

import com.cencal.sigac.enums.TipoCurso;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "students")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false, unique = true)
    private String nif;

    @Column(nullable = false)
    private String telefone;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String curso;

    @Column(name = "check_in", nullable = false)
    private LocalDateTime check_in;

    @Column(name = "check_out", nullable = false)
    private LocalDateTime check_out;

    @Column
    private String observacoes;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_curso", nullable = false)
    private TipoCurso tipo_curso;
}
