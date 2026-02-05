package com.cencal.sigac.controller;

import com.cencal.sigac.entity.Rooms;
import com.cencal.sigac.service.RoomService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/room")
public class RoomController {

    private static final Logger log = LoggerFactory.getLogger(RoomController.class);

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
        log.info("RoomController criado!");
    }

    // Listar todos os quartos
    @GetMapping("/rooms")
    public ResponseEntity<?> getAllRooms() {
        log.debug("GET /api/room/rooms");
        return ResponseEntity.ok(roomService.getAllRooms());
    }

    // Criar novo quarto
    @PostMapping("/createRoom")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<?> createRoom(@RequestBody Rooms room) {
        log.debug("POST /api/room/createRoom");
        log.debug("Dados recebidos: {}", room);
        return ResponseEntity.status(HttpStatus.CREATED).body(roomService.createRoom(room));
    }

    // Editar quarto
    @PutMapping("/editRoom/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<?> editRoom(@PathVariable Integer id, @RequestBody Rooms roomDetails) {
        log.debug("PUT /api/room/editRoom/{}", id);
        return ResponseEntity.ok(roomService.editRoom(id, roomDetails));
    }

    // Excluir quarto
    @DeleteMapping("/deleteRoom/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ADMINISTRACAO')")
    public ResponseEntity<?> deleteRoom(@PathVariable Integer id) {
        log.debug("DELETE /api/room/deleteRoom/{}", id);
        roomService.deleteRoom(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    // Consultar um quarto especifico
    @GetMapping("/room/{id}")
    public ResponseEntity<?> getRoomById(@PathVariable Integer id) {
        log.debug("GET /api/room/room/{}", id);
        return ResponseEntity.ok(roomService.getRoomById(id));
    }
}
