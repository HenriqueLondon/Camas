package com.cencal.sigac.service;

import com.cencal.sigac.entity.Rooms;
import com.cencal.sigac.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RoomService {

    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    // Listar todos os quartos
    public List<Rooms> getAllRooms() {
        return roomRepository.findAll();
    }

    // Criar novo quarto
    public Rooms createRoom(Rooms room) {
        return roomRepository.save(room);
    }

    // Editar informações de um quarto
    public Rooms editRoom(Integer id, Rooms roomDetails) {
        Optional<Rooms> roomOptional = roomRepository.findById(id);
        if (roomOptional.isPresent()) {
            Rooms room = roomOptional.get();
            room.setNumero(roomDetails.getNumero());
            room.setGenero(roomDetails.getGenero());
            room.setEstado(roomDetails.getEstado());
            room.setObservacoes(roomDetails.getObservacoes());
            return roomRepository.save(room);
        }
        throw new RuntimeException("Quarto não encontrado");
    }

    // Excluir quarto
    public void deleteRoom(Integer id) {
        roomRepository.deleteById(id);
    }

    // Consultar um quarto específico por ID
    public Rooms getRoomById(Integer id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Quarto não encontrado"));
    }
}
