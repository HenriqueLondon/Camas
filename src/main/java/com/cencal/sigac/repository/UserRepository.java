package com.cencal.sigac.repository;

import com.cencal.sigac.entity.User;
import com.cencal.sigac.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> { // MUDADO para Integer

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findByRole(Role role);

    List<User> findByAtivo(boolean ativo);

    List<User> findByRoleAndAtivo(Role role, boolean ativo);

    // Combina filtros
    List<User> findByRoleAndAtivoAndEmailContainingIgnoreCase(Role role, boolean ativo, String email);
}