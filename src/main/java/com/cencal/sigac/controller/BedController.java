package com.cencal.sigac.controller;

import com.cencal.sigac.entity.Bed;
import com.cencal.sigac.service.BedService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller para gestao de camas (beds)
 * Base URL: /api/bed
 */
@RestController
@RequestMapping("/api/bed")
public class BedController {

    private static final Logger log = LoggerFactory.getLogger(BedController.class);

    private final BedService bedService;

    public BedController(BedService bedService) {
        this.bedService = bedService;
        log.info("BedController criado");
    }

    /**
     * Listar todas as camas
     * GET /api/bed/beds
     */
    @GetMapping("/beds")
    public ResponseEntity<List<Bed>> getAllBeds() {
        log.debug("GET /api/bed/beds - Listar todas as camas");
        return ResponseEntity.ok(bedService.getAllBeds());
    }

    /**
     * Listar camas disponiveis (nao ocupadas)
     * GET /api/bed/available
     */
    @GetMapping("/available")
    public ResponseEntity<List<Bed>> getAvailableBeds() {
        log.debug("GET /api/bed/available - Listar camas disponiveis");
        return ResponseEntity.ok(bedService.getAvailableBeds());
    }

    /**
     * Listar camas ocupadas
     * GET /api/bed/occupied
     */
    @GetMapping("/occupied")
    public ResponseEntity<List<Bed>> getOccupiedBeds() {
        log.debug("GET /api/bed/occupied - Listar camas ocupadas");
        return ResponseEntity.ok(bedService.getOccupiedBeds());
    }

    /**
     * Listar camas de um quarto especifico
     * GET /api/bed/room/{roomId}
     */
    @GetMapping("/room/{roomId}")
    public ResponseEntity<List<Bed>> getBedsByRoom(@PathVariable Integer roomId) {
        log.debug("GET /api/bed/room/{} - Listar camas do quarto", roomId);
        return ResponseEntity.ok(bedService.getBedsByRoomId(roomId));
    }

    /**
     * Listar camas disponiveis de um quarto especifico
     * GET /api/bed/room/{roomId}/available
     */
    @GetMapping("/room/{roomId}/available")
    public ResponseEntity<List<Bed>> getAvailableBedsByRoom(@PathVariable Integer roomId) {
        log.debug("GET /api/bed/room/{}/available - Camas disponiveis do quarto", roomId);
        return ResponseEntity.ok(bedService.getAvailableBedsByRoom(roomId));
    }

    /**
     * Buscar cama por ID
     * GET /api/bed/bed/{id}
     */
    @GetMapping("/bed/{id}")
    public ResponseEntity<Bed> getBedById(@PathVariable Integer id) {
        log.debug("GET /api/bed/bed/{}", id);
        try {
            Bed bed = bedService.getBedById(id);
            return ResponseEntity.ok(bed);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Criar nova cama
     * POST /api/bed/createBed
     * Body: { "roomId": 1, "identificacao": "101A-A", "ocupada": false }
     */
    @PostMapping("/createBed")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<?> createBed(@RequestBody Bed bed) {
        log.debug("POST /api/bed/createBed - Criar nova cama");
        log.debug("Dados: roomId={}, identificacao={}", bed.getRoomId(), bed.getIdentificacao());

        try {
            Bed savedBed = bedService.createBed(bed);
            log.info("Cama criada com ID: {}", savedBed.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(savedBed);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Editar cama existente
     * PUT /api/bed/editBed/{id}
     * Body: { "identificacao": "101A-B", "ocupada": true }
     */
    @PutMapping("/editBed/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<?> editBed(@PathVariable Integer id, @RequestBody Bed bedDetails) {
        log.debug("PUT /api/bed/editBed/{}", id);

        try {
            Bed updatedBed = bedService.editBed(id, bedDetails);
            log.info("Cama atualizada");
            return ResponseEntity.ok(updatedBed);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Deletar cama
     * DELETE /api/bed/deleteBed/{id}
     */
    @DeleteMapping("/deleteBed/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<?> deleteBed(@PathVariable Integer id) {
        log.debug("DELETE /api/bed/deleteBed/{}", id);

        try {
            bedService.deleteBed(id);
            log.info("Cama deletada");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Ocupar cama (marcar como ocupada)
     * PUT /api/bed/occupy/{id}
     */
    @PutMapping("/occupy/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO')")
    public ResponseEntity<?> occupyBed(@PathVariable Integer id) {
        log.debug("PUT /api/bed/occupy/{} - Ocupar cama", id);

        try {
            Bed bed = bedService.occupyBed(id);
            log.info("Cama ocupada");
            return ResponseEntity.ok(bed);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Liberar cama (marcar como disponivel)
     * PUT /api/bed/release/{id}
     */
    @PutMapping("/release/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO')")
    public ResponseEntity<?> releaseBed(@PathVariable Integer id) {
        log.debug("PUT /api/bed/release/{} - Liberar cama", id);

        try {
            Bed bed = bedService.releaseBed(id);
            log.info("Cama liberada");
            return ResponseEntity.ok(bed);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
