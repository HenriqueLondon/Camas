package com.cencal.sigac.controller;

import com.cencal.sigac.entity.Bed;
import com.cencal.sigac.service.BedService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller para gestão de camas (beds)
 * Base URL: /api/bed
 */
@RestController
@RequestMapping("/api/bed")
public class BedController {

    private final BedService bedService;

    public BedController(BedService bedService) {
        this.bedService = bedService;
        System.out.println("✅ BedController criado");
    }

    /**
     * Listar todas as camas
     * GET /api/bed/beds
     */
    @GetMapping("/beds")
    public ResponseEntity<List<Bed>> getAllBeds() {
        System.out.println("GET /api/bed/beds - Listar todas as camas");
        return ResponseEntity.ok(bedService.getAllBeds());
    }

    /**
     * Listar camas disponíveis (não ocupadas)
     * GET /api/bed/available
     */
    @GetMapping("/available")
    public ResponseEntity<List<Bed>> getAvailableBeds() {
        System.out.println("GET /api/bed/available - Listar camas disponíveis");
        return ResponseEntity.ok(bedService.getAvailableBeds());
    }

    /**
     * Listar camas ocupadas
     * GET /api/bed/occupied
     */
    @GetMapping("/occupied")
    public ResponseEntity<List<Bed>> getOccupiedBeds() {
        System.out.println("GET /api/bed/occupied - Listar camas ocupadas");
        return ResponseEntity.ok(bedService.getOccupiedBeds());
    }

    /**
     * Listar camas de um quarto específico
     * GET /api/bed/room/{roomId}
     */
    @GetMapping("/room/{roomId}")
    public ResponseEntity<List<Bed>> getBedsByRoom(@PathVariable Integer roomId) {
        System.out.println("GET /api/bed/room/" + roomId + " - Listar camas do quarto");
        return ResponseEntity.ok(bedService.getBedsByRoomId(roomId));
    }

    /**
     * Listar camas disponíveis de um quarto específico
     * GET /api/bed/room/{roomId}/available
     */
    @GetMapping("/room/{roomId}/available")
    public ResponseEntity<List<Bed>> getAvailableBedsByRoom(@PathVariable Integer roomId) {
        System.out.println("GET /api/bed/room/" + roomId + "/available - Camas disponíveis do quarto");
        return ResponseEntity.ok(bedService.getAvailableBedsByRoom(roomId));
    }

    /**
     * Buscar cama por ID
     * GET /api/bed/bed/{id}
     */
    @GetMapping("/bed/{id}")
    public ResponseEntity<Bed> getBedById(@PathVariable Integer id) {
        System.out.println("GET /api/bed/bed/" + id);
        try {
            Bed bed = bedService.getBedById(id);
            return ResponseEntity.ok(bed);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Criar nova cama
     * POST /api/bed/createBed
     * Body: { "roomId": 1, "identificacao": "101A-A", "ocupada": false }
     */
    @PostMapping("/createBed")
    public ResponseEntity<?> createBed(@RequestBody Bed bed) {
        System.out.println("POST /api/bed/createBed - Criar nova cama");
        System.out.println("Dados: roomId=" + bed.getRoomId() + ", identificacao=" + bed.getIdentificacao());
        
        try {
            Bed savedBed = bedService.createBed(bed);
            System.out.println("✅ Cama criada com ID: " + savedBed.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(savedBed);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Editar cama existente
     * PUT /api/bed/editBed/{id}
     * Body: { "identificacao": "101A-B", "ocupada": true }
     */
    @PutMapping("/editBed/{id}")
    public ResponseEntity<?> editBed(@PathVariable Integer id, @RequestBody Bed bedDetails) {
        System.out.println("PUT /api/bed/editBed/" + id);
        
        try {
            Bed updatedBed = bedService.editBed(id, bedDetails);
            System.out.println("✅ Cama atualizada");
            return ResponseEntity.ok(updatedBed);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Deletar cama
     * DELETE /api/bed/deleteBed/{id}
     */
    @DeleteMapping("/deleteBed/{id}")
    public ResponseEntity<?> deleteBed(@PathVariable Integer id) {
        System.out.println("DELETE /api/bed/deleteBed/" + id);
        
        try {
            bedService.deleteBed(id);
            System.out.println("✅ Cama deletada");
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Ocupar cama (marcar como ocupada)
     * PUT /api/bed/occupy/{id}
     */
    @PutMapping("/occupy/{id}")
    public ResponseEntity<?> occupyBed(@PathVariable Integer id) {
        System.out.println("PUT /api/bed/occupy/" + id + " - Ocupar cama");
        
        try {
            Bed bed = bedService.occupyBed(id);
            System.out.println("✅ Cama ocupada");
            return ResponseEntity.ok(bed);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Liberar cama (marcar como disponível)
     * PUT /api/bed/release/{id}
     */
    @PutMapping("/release/{id}")
    public ResponseEntity<?> releaseBed(@PathVariable Integer id) {
        System.out.println("PUT /api/bed/release/" + id + " - Liberar cama");
        
        try {
            Bed bed = bedService.releaseBed(id);
            System.out.println("✅ Cama liberada");
            return ResponseEntity.ok(bed);
        } catch (RuntimeException e) {
            System.out.println("❌ Erro: " + e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
