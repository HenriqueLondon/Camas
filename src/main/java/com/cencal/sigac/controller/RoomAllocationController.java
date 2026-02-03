package com.cencal.sigac.controller;

import com.cencal.sigac.entity.RoomAllocation;
import com.cencal.sigac.service.RoomAllocationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller para gestão de alocação de quartos/camas
 * Base URL: /api/allocation
 */
@RestController
@RequestMapping("/api/allocation")
public class RoomAllocationController {

    private final RoomAllocationService allocationService;

    public RoomAllocationController(RoomAllocationService allocationService) {
        this.allocationService = allocationService;
        System.out.println("✅ RoomAllocationController criado");
    }

    /**
     * Listar todas as alocações
     * GET /api/allocation/allocations
     */
    @GetMapping("/allocations")
    public ResponseEntity<List<RoomAllocation>> getAllAllocations() {
        System.out.println("GET /api/allocation/allocations - Listar todas");
        return ResponseEntity.ok(allocationService.getAllAllocations());
    }

    /**
     * Listar apenas alocações ativas
     * GET /api/allocation/active
     */
    @GetMapping("/active")
    public ResponseEntity<List<RoomAllocation>> getActiveAllocations() {
        System.out.println("GET /api/allocation/active - Listar ativas");
        return ResponseEntity.ok(allocationService.getActiveAllocations());
    }

    /**
     * Listar alocações inativas (histórico)
     * GET /api/allocation/inactive
     */
    @GetMapping("/inactive")
    public ResponseEntity<List<RoomAllocation>> getInactiveAllocations() {
        System.out.println("GET /api/allocation/inactive - Listar inativas");
        return ResponseEntity.ok(allocationService.getInactiveAllocations());
    }

    /**
     * Buscar alocação por ID
     * GET /api/allocation/allocation/{id}
     */
    @GetMapping("/allocation/{id}")
    public ResponseEntity<?> getAllocationById(@PathVariable Integer id) {
        System.out.println("GET /api/allocation/allocation/" + id);
        
        try {
            RoomAllocation allocation = allocationService.getAllocationById(id);
            return ResponseEntity.ok(allocation);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Buscar todas as alocações de um aluno
     * GET /api/allocation/student/{studentId}
     */
    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<RoomAllocation>> getAllocationsByStudent(@PathVariable Integer studentId) {
        System.out.println("GET /api/allocation/student/" + studentId);
        return ResponseEntity.ok(allocationService.getAllocationsByStudentId(studentId));
    }

    /**
     * Buscar alocação ativa de um aluno
     * GET /api/allocation/student/{studentId}/active
     */
    @GetMapping("/student/{studentId}/active")
    public ResponseEntity<?> getActiveAllocationByStudent(@PathVariable Integer studentId) {
        System.out.println("GET /api/allocation/student/" + studentId + "/active");
        
        RoomAllocation allocation = allocationService.getActiveAllocationByStudent(studentId);
        if (allocation == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(allocation);
    }

    /**
     * Buscar todas as alocações de um quarto
     * GET /api/allocation/room/{roomId}
     */
    @GetMapping("/room/{roomId}")
    public ResponseEntity<List<RoomAllocation>> getAllocationsByRoom(@PathVariable Integer roomId) {
        System.out.println("GET /api/allocation/room/" + roomId);
        return ResponseEntity.ok(allocationService.getAllocationsByRoomId(roomId));
    }

    /**
     * Buscar alocações ativas de um quarto
     * GET /api/allocation/room/{roomId}/active
     */
    @GetMapping("/room/{roomId}/active")
    public ResponseEntity<List<RoomAllocation>> getActiveAllocationsByRoom(@PathVariable Integer roomId) {
        System.out.println("GET /api/allocation/room/" + roomId + "/active");
        return ResponseEntity.ok(allocationService.getActiveAllocationsByRoom(roomId));
    }

    /**
     * Criar nova alocação (check-in)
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
    public ResponseEntity<?> createAllocation(@RequestBody RoomAllocation allocation) {
        System.out.println("POST /api/allocation/createAllocation - Criar alocação (check-in)");
        System.out.println("Student: " + allocation.getStudentId() + 
                         ", Room: " + allocation.getRoomId() + 
                         ", Bed: " + allocation.getBedId());
        
        try {
            RoomAllocation savedAllocation = allocationService.createAllocation(allocation);
            System.out.println("✅ Alocação criada com ID: " + savedAllocation.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(savedAllocation);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Editar alocação existente
     * PUT /api/allocation/editAllocation/{id}
     * Body: {
     *   "bedId": 2,
     *   "dataFim": "2026-09-01T10:00:00"
     * }
     */
    @PutMapping("/editAllocation/{id}")
    public ResponseEntity<?> editAllocation(@PathVariable Integer id, 
                                           @RequestBody RoomAllocation allocationDetails) {
        System.out.println("PUT /api/allocation/editAllocation/" + id);
        
        try {
            RoomAllocation updatedAllocation = allocationService.editAllocation(id, allocationDetails);
            System.out.println("✅ Alocação atualizada");
            return ResponseEntity.ok(updatedAllocation);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Desativar alocação (check-out)
     * POST /api/allocation/deactivate/{id}
     */
    @PostMapping("/deactivate/{id}")
    public ResponseEntity<?> deactivateAllocation(@PathVariable Integer id) {
        System.out.println("POST /api/allocation/deactivate/" + id + " - Check-out");
        
        try {
            RoomAllocation allocation = allocationService.deactivateAllocation(id);
            System.out.println("✅ Alocação desativada (check-out realizado)");
            return ResponseEntity.ok(allocation);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Deletar alocação
     * DELETE /api/allocation/deleteAllocation/{id}
     * ATENÇÃO: Use com cuidado! Prefira desativar em vez de deletar
     */
    @DeleteMapping("/deleteAllocation/{id}")
    public ResponseEntity<?> deleteAllocation(@PathVariable Integer id) {
        System.out.println("DELETE /api/allocation/deleteAllocation/" + id);
        
        try {
            allocationService.deleteAllocation(id);
            System.out.println("✅ Alocação deletada");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
