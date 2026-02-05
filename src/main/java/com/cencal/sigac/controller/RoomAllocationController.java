package com.cencal.sigac.controller;

import com.cencal.sigac.entity.RoomAllocation;
import com.cencal.sigac.service.RoomAllocationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller para gestao de alocacao de quartos/camas
 * Base URL: /api/allocation
 */
@RestController
@RequestMapping("/api/allocation")
public class RoomAllocationController {

    private static final Logger log = LoggerFactory.getLogger(RoomAllocationController.class);

    private final RoomAllocationService allocationService;

    public RoomAllocationController(RoomAllocationService allocationService) {
        this.allocationService = allocationService;
        log.info("RoomAllocationController criado");
    }

    /**
     * Listar todas as alocacoes
     * GET /api/allocation/allocations
     */
    @GetMapping("/allocations")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<RoomAllocation>> getAllAllocations() {
        log.debug("GET /api/allocation/allocations - Listar todas");
        return ResponseEntity.ok(allocationService.getAllAllocations());
    }

    /**
     * Listar apenas alocacoes ativas
     * GET /api/allocation/active
     */
    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<RoomAllocation>> getActiveAllocations() {
        log.debug("GET /api/allocation/active - Listar ativas");
        return ResponseEntity.ok(allocationService.getActiveAllocations());
    }

    /**
     * Listar alocacoes inativas (historico)
     * GET /api/allocation/inactive
     */
    @GetMapping("/inactive")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<RoomAllocation>> getInactiveAllocations() {
        log.debug("GET /api/allocation/inactive - Listar inativas");
        return ResponseEntity.ok(allocationService.getInactiveAllocations());
    }

    /**
     * Buscar alocacao por ID
     * GET /api/allocation/allocation/{id}
     */
    @GetMapping("/allocation/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO','CONTABILIDADE')")
    public ResponseEntity<?> getAllocationById(@PathVariable Integer id) {
        log.debug("GET /api/allocation/allocation/{}", id);

        try {
            RoomAllocation allocation = allocationService.getAllocationById(id);
            return ResponseEntity.ok(allocation);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Buscar todas as alocacoes de um aluno
     * GET /api/allocation/student/{studentId}
     */
    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<RoomAllocation>> getAllocationsByStudent(@PathVariable Integer studentId) {
        log.debug("GET /api/allocation/student/{}", studentId);
        return ResponseEntity.ok(allocationService.getAllocationsByStudentId(studentId));
    }

    /**
     * Buscar alocacao ativa de um aluno
     * GET /api/allocation/student/{studentId}/active
     */
    @GetMapping("/student/{studentId}/active")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO','CONTABILIDADE')")
    public ResponseEntity<?> getActiveAllocationByStudent(@PathVariable Integer studentId) {
        log.debug("GET /api/allocation/student/{}/active", studentId);

        RoomAllocation allocation = allocationService.getActiveAllocationByStudent(studentId);
        if (allocation == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(allocation);
    }

    /**
     * Buscar todas as alocacoes de um quarto
     * GET /api/allocation/room/{roomId}
     */
    @GetMapping("/room/{roomId}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<RoomAllocation>> getAllocationsByRoom(@PathVariable Integer roomId) {
        log.debug("GET /api/allocation/room/{}", roomId);
        return ResponseEntity.ok(allocationService.getAllocationsByRoomId(roomId));
    }

    /**
     * Buscar alocacoes ativas de um quarto
     * GET /api/allocation/room/{roomId}/active
     */
    @GetMapping("/room/{roomId}/active")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO','RECECAO','CONTABILIDADE')")
    public ResponseEntity<List<RoomAllocation>> getActiveAllocationsByRoom(@PathVariable Integer roomId) {
        log.debug("GET /api/allocation/room/{}/active", roomId);
        return ResponseEntity.ok(allocationService.getActiveAllocationsByRoom(roomId));
    }

    /**
     * Criar nova alocacao (check-in)
     * POST /api/allocation/createAllocation
     * Body: {
     *   "studentId": 1,
     *   "roomId": 1,
     *   "bedId": 1,
     *   "criadoPor": 1,
     *   "dataInicio": "2026-02-01T10:00:00",
     *   "dataFim": "2026-08-01T10:00:00",
     *   "ativo": true
     * }
     */
    @PostMapping("/createAllocation")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<?> createAllocation(@RequestBody RoomAllocation allocation) {
        log.debug("POST /api/allocation/createAllocation - Criar alocacao (check-in)");
        log.debug("Student: {}, Room: {}, Bed: {}", allocation.getStudentId(),
                allocation.getRoomId(), allocation.getBedId());

        try {
            RoomAllocation savedAllocation = allocationService.createAllocation(allocation);
            log.info("Alocacao criada com ID: {}", savedAllocation.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(savedAllocation);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Editar alocacao existente
     * PUT /api/allocation/editAllocation/{id}
     * Body: {
     *   "bedId": 2,
     *   "dataFim": "2026-09-01T10:00:00"
     * }
     */
    @PutMapping("/editAllocation/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<?> editAllocation(@PathVariable Integer id,
                                           @RequestBody RoomAllocation allocationDetails) {
        log.debug("PUT /api/allocation/editAllocation/{}", id);

        try {
            RoomAllocation updatedAllocation = allocationService.editAllocation(id, allocationDetails);
            log.info("Alocacao atualizada");
            return ResponseEntity.ok(updatedAllocation);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Desativar alocacao (check-out)
     * POST /api/allocation/deactivate/{id}
     */
    @PostMapping("/deactivate/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','RECECAO')")
    public ResponseEntity<?> deactivateAllocation(@PathVariable Integer id) {
        log.debug("POST /api/allocation/deactivate/{} - Check-out", id);

        try {
            RoomAllocation allocation = allocationService.deactivateAllocation(id);
            log.info("Alocacao desativada (check-out realizado)");
            return ResponseEntity.ok(allocation);
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Deletar alocacao
     * DELETE /api/allocation/deleteAllocation/{id}
     * ATENCAO: Use com cuidado! Prefira desativar em vez de deletar
     */
    @DeleteMapping("/deleteAllocation/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteAllocation(@PathVariable Integer id) {
        log.debug("DELETE /api/allocation/deleteAllocation/{}", id);

        try {
            allocationService.deleteAllocation(id);
            log.info("Alocacao deletada");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (RuntimeException e) {
            log.error("Erro: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
