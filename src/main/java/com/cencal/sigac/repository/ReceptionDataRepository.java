package com.cencal.sigac.repository;

import com.cencal.sigac.entity.ReceptionData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository para operações de banco de dados da entidade ReceptionData
 */
@Repository
public interface ReceptionDataRepository extends JpaRepository<ReceptionData, Integer> {
    
    /**
     * Buscar dados de recepção de um aluno específico
     * Como student_id é UNIQUE, retorna Optional
     */
    Optional<ReceptionData> findByStudentId(Integer studentId);
    
    /**
     * Verificar se já existem dados de recepção para um aluno
     */
    boolean existsByStudentId(Integer studentId);
}
