package com.cencal.sigac.controller;

import com.cencal.sigac.entity.Rooms;
import com.cencal.sigac.service.RoomService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/room")
public class RoomController {  // SEM @CrossOrigin

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
        System.out.println("✅ RoomController criado!");
    }

    // 🔥 ENDPOINT DE TESTE SIMPLES
    @GetMapping("/test")
    public ResponseEntity<String> test() {
        System.out.println("✅ GET /api/room/test ACESSADO!");
        return ResponseEntity.ok("RoomController FUNCIONA!");
    }

    // Listar todos os quartos
    @GetMapping("/rooms")
    public ResponseEntity<?> getAllRooms() {
        System.out.println("GET /api/room/rooms");
        return ResponseEntity.ok(roomService.getAllRooms());
    }

    // Criar novo quarto
    @PostMapping("/createRoom")
    public ResponseEntity<?> createRoom(@RequestBody Rooms room) {
        System.out.println("POST /api/room/createRoom");
        System.out.println("Dados recebidos: " + room);
        return ResponseEntity.status(HttpStatus.CREATED).body(roomService.createRoom(room));
    }

    // Editar quarto
    @PutMapping("/editRoom/{id}")
    public ResponseEntity<?> editRoom(@PathVariable Integer id, @RequestBody Rooms roomDetails) {
        System.out.println("PUT /api/room/editRoom/" + id);
        return ResponseEntity.ok(roomService.editRoom(id, roomDetails));
    }

    // Excluir quarto
    @DeleteMapping("/deleteRoom/{id}")
    public ResponseEntity<?> deleteRoom(@PathVariable Integer id) {
        System.out.println("DELETE /api/room/deleteRoom/" + id);
        roomService.deleteRoom(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    // Consultar um quarto específico
    @GetMapping("/room/{id}")
    public ResponseEntity<?> getRoomById(@PathVariable Integer id) {
        System.out.println("GET /api/room/room/" + id);
        return ResponseEntity.ok(roomService.getRoomById(id));
    }
}