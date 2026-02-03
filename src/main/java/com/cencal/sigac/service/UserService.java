package com.cencal.sigac.service;

import com.cencal.sigac.dto.EditUserRequest;
import com.cencal.sigac.entity.User;
import com.cencal.sigac.enums.Role;
import com.cencal.sigac.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final DataSource dataSource;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, DataSource dataSource, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.dataSource = dataSource;
        this.passwordEncoder = passwordEncoder;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Integer id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado com ID: " + id));
    }

    public User editUser(EditUserRequest request) {
        // Se não tem ID, é criação
        if (request.getId() == null) {
            return createUser(request);
        }

        // Se tem ID, é atualização
        return updateUser(request);
    }

    private User createUser(EditUserRequest request) {
        // Validações para criação
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email é obrigatório");
        }
        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new RuntimeException("Nome é obrigatório");
        }
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new RuntimeException("Senha é obrigatória");
        }

        // Verificar se email já existe
        if (userRepository.existsByEmail(request.getEmail().trim())) {
            throw new RuntimeException("Email já está em uso: " + request.getEmail());
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(request.getPassword().trim()));
        user.setRole(request.getRole() != null ? request.getRole() : Role.ADMIN);
        user.setAtivo(request.getAtivo() != null ? request.getAtivo() : true); // CORRIGIDO: getAtivo() em vez de isAtivo()
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        return userRepository.save(user);
    }

    private User updateUser(EditUserRequest request) {
        User user = userRepository.findById(request.getId())
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado com ID: " + request.getId()));

        // Atualize os campos
        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            user.setName(request.getName().trim());
        }

        if (request.getEmail() != null && !request.getEmail().trim().isEmpty()) {
            // Verificar se o novo email já existe (exceto para o próprio usuário)
            if (!user.getEmail().equalsIgnoreCase(request.getEmail().trim())) {
                if (userRepository.existsByEmail(request.getEmail().trim())) {
                    throw new RuntimeException("Email já está em uso: " + request.getEmail());
                }
                user.setEmail(request.getEmail().trim().toLowerCase());
            }
        }

        if (request.getRole() != null) {
            user.setRole(request.getRole());
        }

        if (request.getAtivo() != null) { // CORRIGIDO: getAtivo() em vez de isAtivo()
            user.setAtivo(request.getAtivo());
        }

        // Atualize a senha apenas se foi fornecida
        if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword().trim()));
        }

        user.setUpdatedAt(LocalDateTime.now());

        // Salve o usuário atualizado
        return userRepository.save(user);
    }

    public boolean isAdmin(Integer id) {
        Optional<User> optionalUser = userRepository.findById(id);

        if (optionalUser.isPresent()) {
            User user = optionalUser.get();
            return user.getRole() == Role.ADMIN;
        }

        return false;
    }

    public User updateUserStatus(Integer id, boolean ativo) {
        User user = getUserById(id);
        user.setAtivo(ativo);
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    public void deleteUser(Integer id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("Usuário não encontrado com ID: " + id);
        }
        userRepository.deleteById(id);
    }

    public List<User> getUsersByRole(Role role) {
        return userRepository.findByRole(role);
    }

    public List<User> getActiveUsers() {
        return userRepository.findByAtivo(true);
    }

    public List<User> getUsersByRoleAndStatus(Role role, boolean ativo) {
        return userRepository.findByRoleAndAtivo(role, ativo);
    }

    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    // Método para criar usuário diretamente (sem DTO)
    public User createUserDirect(String name, String email, String password, Role role) {
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email já está em uso: " + email);
        }

        User user = new User();
        user.setName(name.trim());
        user.setEmail(email.trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(password.trim()));
        user.setRole(role != null ? role : Role.ADMIN);
        user.setAtivo(true);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        return userRepository.save(user);
    }
}