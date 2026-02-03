package com.cencal.sigac.repository;

import com.cencal.sigac.entity.RoomAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository para operações de banco de dados da entidade RoomAllocation
 */
@Repository
public interface RoomAllocationRepository extends JpaRepository<RoomAllocation, Integer> {
    
    /**
     * Buscar todas as alocações de um aluno específico
     */
    List<RoomAllocation> findByStudentId(Integer studentId);
    
    /**
     * Buscar todas as alocações de um quarto específico
     */
    List<RoomAllocation> findByRoomId(Integer roomId);
    
    /**
     * Buscar todas as alocações ativas ou inativas
     */
    List<RoomAllocation> findByAtivo(Boolean ativo);
    
    /**
     * Buscar alocação ativa de um aluno específico
     */
    Optional<RoomAllocation> findByStudentIdAndAtivo(Integer studentId, Boolean ativo);
    
    /**
     * Buscar alocações ativas de um quarto específico
     */
    List<RoomAllocation> findByRoomIdAndAtivo(Integer roomId, Boolean ativo);
    
    /**
     * Buscar alocação de uma cama específica ativa
     */
    Optional<RoomAllocation> findByBedIdAndAtivo(Integer bedId, Boolean ativo);
}
