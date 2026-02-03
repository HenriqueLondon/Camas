package com.cencal.sigac.repository;

import com.cencal.sigac.entity.Rooms;
import com.cencal.sigac.enums.EstadoQuarto;
import com.cencal.sigac.enums.Genero;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Rooms, Integer> {

    List<Rooms> findByEstado(EstadoQuarto estado);

    List<Rooms> findByGenero(Genero genero);

    Optional<Rooms> findByNumero(String numero);

    List<Rooms> findByGeneroAndEstado(Genero genero, EstadoQuarto estado);

    // Pesquisar por quartos disponíveis ou com observações
    List<Rooms> findByEstadoAndObservacoesContainingIgnoreCase(EstadoQuarto estado, String observacao);
}
