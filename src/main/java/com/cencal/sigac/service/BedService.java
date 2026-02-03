package com.cencal.sigac.service;

import com.cencal.sigac.entity.Bed;
import com.cencal.sigac.repository.BedRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Service para lógica de negócio relacionada a camas (beds)
 */
@Service
public class BedService {
    
    private final BedRepository bedRepository;

    public BedService(BedRepository bedRepository) {
        this.bedRepository = bedRepository;
    }

    /**
     * Listar todas as camas
     */
    public List<Bed> getAllBeds() {
        return bedRepository.findAll();
    }

    /**
     * Listar camas de um quarto específico
     */
    public List<Bed> getBedsByRoomId(Integer roomId) {
        return bedRepository.findByRoomId(roomId);
    }

    /**
     * Listar camas disponíveis (não ocupadas)
     */
    public List<Bed> getAvailableBeds() {
        return bedRepository.findByOcupada(false);
    }

    /**
     * Listar camas ocupadas
     */
    public List<Bed> getOccupiedBeds() {
        return bedRepository.findByOcupada(true);
    }

    /**
     * Listar camas disponíveis de um quarto específico
     */
    public List<Bed> getAvailableBedsByRoom(Integer roomId) {
        return bedRepository.findByRoomIdAndOcupada(roomId, false);
    }

    /**
     * Buscar cama por ID
     */
    public Bed getBedById(Integer id) {
        return bedRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cama não encontrada com ID: " + id));
    }

    /**
     * Criar nova cama
     */
    @Transactional
    public Bed createBed(Bed bed) {
        // Validações
        if (bed.getRoomId() == null) {
            throw new RuntimeException("room_id é obrigatório");
        }
        if (bed.getIdentificacao() == null || bed.getIdentificacao().trim().isEmpty()) {
            throw new RuntimeException("identificacao é obrigatória");
        }
        
        // Definir valores padrão
        if (bed.getOcupada() == null) {
            bed.setOcupada(false);
        }
        
        return bedRepository.save(bed);
    }

    /**
     * Editar cama existente
     */
    @Transactional
    public Bed editBed(Integer id, Bed bedDetails) {
        Bed bed = getBedById(id);
        
        if (bedDetails.getIdentificacao() != null) {
            bed.setIdentificacao(bedDetails.getIdentificacao());
        }
        if (bedDetails.getOcupada() != null) {
            bed.setOcupada(bedDetails.getOcupada());
        }
        if (bedDetails.getRoomId() != null) {
            bed.setRoomId(bedDetails.getRoomId());
        }
        
        return bedRepository.save(bed);
    }

    /**
     * Deletar cama
     */
    @Transactional
    public void deleteBed(Integer id) {
        if (!bedRepository.existsById(id)) {
            throw new RuntimeException("Cama não encontrada com ID: " + id);
        }
        bedRepository.deleteById(id);
    }

    /**
     * Ocupar cama (marcar como ocupada)
     */
    @Transactional
    public Bed occupyBed(Integer id) {
        Bed bed = getBedById(id);
        
        if (bed.getOcupada()) {
            throw new RuntimeException("Cama já está ocupada");
        }
        
        bed.setOcupada(true);
        return bedRepository.save(bed);
    }

    /**
     * Liberar cama (marcar como disponível)
     */
    @Transactional
    public Bed releaseBed(Integer id) {
        Bed bed = getBedById(id);
        
        if (!bed.getOcupada()) {
            throw new RuntimeException("Cama já está disponível");
        }
        
        bed.setOcupada(false);
        return bedRepository.save(bed);
    }
}
