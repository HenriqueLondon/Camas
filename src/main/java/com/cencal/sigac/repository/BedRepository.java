package com.cencal.sigac.repository;

import com.cencal.sigac.entity.Bed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository para operações de banco de dados da entidade Bed
 */
@Repository
public interface BedRepository extends JpaRepository<Bed, Integer> {
    
    /**
     * Buscar todas as camas de um quarto específico
     */
    List<Bed> findByRoomId(Integer roomId);
    
    /**
     * Buscar camas por status de ocupação
     */
    List<Bed> findByOcupada(Boolean ocupada);
    
    /**
     * Buscar camas disponíveis de um quarto específico
     */
    List<Bed> findByRoomIdAndOcupada(Integer roomId, Boolean ocupada);
}
