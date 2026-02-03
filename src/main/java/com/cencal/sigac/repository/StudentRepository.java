
/*
@ katherine
 */
package com.cencal.sigac.repository;

import com.cencal.sigac.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentRepository extends JpaRepository<Student, Integer> {

    // Pesquisar por nome (parcial, case-insensitive)
    List<Student> findByNomeContainingIgnoreCase(String nome);

    // Pesquisar por curso
    List<Student> findByCursoContainingIgnoreCase(String curso);

    // Pesquisar por NIF
    List<Student> findByNif(String nif);

    // Combina filtros comuns
    List<Student> findByNomeContainingIgnoreCaseAndCursoContainingIgnoreCase(String nome, String curso);

    List<Student> findByCursoContainingIgnoreCaseAndNif(String curso, String nif);

    List<Student> findByNomeContainingIgnoreCaseAndNif(String nome, String nif);
}

