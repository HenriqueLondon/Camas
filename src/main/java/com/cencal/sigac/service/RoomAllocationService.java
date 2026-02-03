package com.cencal.sigac.service;

import com.cencal.sigac.entity.RoomAllocation;
import com.cencal.sigac.repository.RoomAllocationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Service para lógica de negócio relacionada a alocação de quartos
 */
@Service
public class RoomAllocationService {
    
    private final RoomAllocationRepository allocationRepository;
    private final BedService bedService;

    public RoomAllocationService(RoomAllocationRepository allocationRepository, BedService bedService) {
        this.allocationRepository = allocationRepository;
        this.bedService = bedService;
    }

    /**
     * Listar todas as alocações
     */
    public List<RoomAllocation> getAllAllocations() {
        return allocationRepository.findAll();
    }

    /**
     * Listar apenas alocações ativas
     */
    public List<RoomAllocation> getActiveAllocations() {
        return allocationRepository.findByAtivo(true);
    }

    /**
     * Listar alocações inativas (histórico)
     */
    public List<RoomAllocation> getInactiveAllocations() {
        return allocationRepository.findByAtivo(false);
    }

    /**
     * Buscar alocação por ID
     */
    public RoomAllocation getAllocationById(Integer id) {
        return allocationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alocação não encontrada com ID: " + id));
    }

    /**
     * Buscar todas as alocações de um aluno
     */
    public List<RoomAllocation> getAllocationsByStudentId(Integer studentId) {
        return allocationRepository.findByStudentId(studentId);
    }

    /**
     * Buscar alocação ativa de um aluno
     */
    public RoomAllocation getActiveAllocationByStudent(Integer studentId) {
        return allocationRepository.findByStudentIdAndAtivo(studentId, true)
                .orElse(null);
    }

    /**
     * Buscar todas as alocações de um quarto
     */
    public List<RoomAllocation> getAllocationsByRoomId(Integer roomId) {
        return allocationRepository.findByRoomId(roomId);
    }

    /**
     * Buscar alocações ativas de um quarto
     */
    public List<RoomAllocation> getActiveAllocationsByRoom(Integer roomId) {
        return allocationRepository.findByRoomIdAndAtivo(roomId, true);
    }

    /**
     * Criar nova alocação (check-in)
     */
    @Transactional
    public RoomAllocation createAllocation(RoomAllocation allocation) {
        // Validações
        if (allocation.getStudentId() == null) {
            throw new RuntimeException("student_id é obrigatório");
        }
        if (allocation.getRoomId() == null) {
            throw new RuntimeException("room_id é obrigatório");
        }
        if (allocation.getBedId() == null) {
            throw new RuntimeException("bed_id é obrigatório");
        }
        if (allocation.getCriadoPor() == null) {
            throw new RuntimeException("criado_por é obrigatório");
        }
        if (allocation.getDataInicio() == null) {
            throw new RuntimeException("data_inicio é obrigatória");
        }
        if (allocation.getDataFim() == null) {
            throw new RuntimeException("data_fim é obrigatória");
        }

        // Verificar se aluno já tem alocação ativa
        RoomAllocation existingAllocation = getActiveAllocationByStudent(allocation.getStudentId());
        if (existingAllocation != null) {
            throw new RuntimeException("Aluno já possui uma alocação ativa");
        }

        // Verificar se cama já está ocupada
        var bedAllocation = allocationRepository.findByBedIdAndAtivo(allocation.getBedId(), true);
        if (bedAllocation.isPresent()) {
            throw new RuntimeException("Cama já está ocupada");
        }

        // Definir valores padrão
        if (allocation.getAtivo() == null) {
            allocation.setAtivo(true);
        }

        // Ocupar a cama
        try {
            bedService.occupyBed(allocation.getBedId());
        } catch (Exception e) {
            throw new RuntimeException("Erro ao ocupar cama: " + e.getMessage());
        }

        return allocationRepository.save(allocation);
    }

    /**
     * Editar alocação existente
     */
    @Transactional
    public RoomAllocation editAllocation(Integer id, RoomAllocation allocationDetails) {
        RoomAllocation allocation = getAllocationById(id);
        
        // Se mudou a cama, precisa liberar a antiga e ocupar a nova
        if (allocationDetails.getBedId() != null && 
            !allocationDetails.getBedId().equals(allocation.getBedId())) {
            
            // Verificar se nova cama está disponível
            var bedAllocation = allocationRepository.findByBedIdAndAtivo(allocationDetails.getBedId(), true);
            if (bedAllocation.isPresent()) {
                throw new RuntimeException("Nova cama já está ocupada");
            }
            
            // Liberar cama antiga
            try {
                bedService.releaseBed(allocation.getBedId());
            } catch (Exception e) {
                // Cama antiga pode já estar liberada, continuar
            }
            
            // Ocupar nova cama
            bedService.occupyBed(allocationDetails.getBedId());
            allocation.setBedId(allocationDetails.getBedId());
        }
        
        // Atualizar outros campos
        if (allocationDetails.getRoomId() != null) {
            allocation.setRoomId(allocationDetails.getRoomId());
        }
        if (allocationDetails.getDataInicio() != null) {
            allocation.setDataInicio(allocationDetails.getDataInicio());
        }
        if (allocationDetails.getDataFim() != null) {
            allocation.setDataFim(allocationDetails.getDataFim());
        }
        if (allocationDetails.getAtivo() != null) {
            allocation.setAtivo(allocationDetails.getAtivo());
        }
        
        return allocationRepository.save(allocation);
    }

    /**
     * Desativar alocação (check-out)
     */
    @Transactional
    public RoomAllocation deactivateAllocation(Integer id) {
        RoomAllocation allocation = getAllocationById(id);
        
        if (!allocation.getAtivo()) {
            throw new RuntimeException("Alocação já está inativa");
        }
        
        // Liberar a cama
        try {
            bedService.releaseBed(allocation.getBedId());
        } catch (Exception e) {
            // Cama pode já estar liberada, continuar
        }
        
        allocation.setAtivo(false);
        return allocationRepository.save(allocation);
    }

    /**
     * Deletar alocação
     * CUIDADO: Só deve ser usado em casos especiais, prefira desativar
     */
    @Transactional
    public void deleteAllocation(Integer id) {
        RoomAllocation allocation = getAllocationById(id);
        
        // Se estava ativa, liberar a cama
        if (allocation.getAtivo()) {
            try {
                bedService.releaseBed(allocation.getBedId());
            } catch (Exception e) {
                // Ignorar erro se cama já liberada
            }
        }
        
        allocationRepository.deleteById(id);
    }
}
