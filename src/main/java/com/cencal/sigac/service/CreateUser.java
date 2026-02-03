package com.cencal.sigac.service;

import com.cencal.sigac.dto.CreateUserRequest;
import com.cencal.sigac.entity.User;
import com.cencal.sigac.enums.Role;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Timestamp;
import java.time.LocalDateTime;

@Service
public class CreateUser {

    private final DataSource dataSource;
    private final PasswordEncoder passwordEncoder;

    public CreateUser(DataSource dataSource, PasswordEncoder passwordEncoder) {
        this.dataSource = dataSource;
        this.passwordEncoder = passwordEncoder;
        System.out.println("✅ CreateUser service inicializado");
    }

    public User newUser(CreateUserRequest request) {
        try {
            // Validar request
            if (request.getName() == null || request.getName().trim().isEmpty()) {
                throw new RuntimeException("Nome é obrigatório");
            }

            if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
                throw new RuntimeException("Email é obrigatório");
            }

            if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                throw new RuntimeException("Password é obrigatória");
            }

            // Usar role do request ou padrão
            Role role = request.getRole();
            if (role == null) {
                role = Role.ADMIN; // ou outro valor padrão que exista
            }

            // Verificar se email já existe
            if (emailExists(request.getEmail())) {
                throw new RuntimeException("Email já está em uso: " + request.getEmail());
            }

            String sql = """
                INSERT INTO users (name, email, password, role, ativo, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """;

            try (
                    Connection conn = dataSource.getConnection();
                    PreparedStatement stmt = conn.prepareStatement(
                            sql,
                            PreparedStatement.RETURN_GENERATED_KEYS
                    )
            ) {
                String encodedPassword = passwordEncoder.encode(request.getPassword());

                // Definir parâmetros
                stmt.setString(1, request.getName().trim());
                stmt.setString(2, request.getEmail().trim().toLowerCase());
                stmt.setString(3, encodedPassword);
                stmt.setString(4, role.name());
                stmt.setBoolean(5, true); // ativo
                stmt.setTimestamp(6, Timestamp.valueOf(LocalDateTime.now())); // created_at
                stmt.setTimestamp(7, Timestamp.valueOf(LocalDateTime.now())); // updated_at

                int rowsAffected = stmt.executeUpdate();

                // Obter ID gerado
                ResultSet keys = stmt.getGeneratedKeys();
                if (keys.next()) {
                    Integer id = keys.getInt(1); // MUDADO: getInt em vez de getLong

                    // Criar objeto User de retorno
                    User user = new User();
                    user.setId(id);
                    user.setName(request.getName());
                    user.setEmail(request.getEmail());
                    user.setRole(role);
                    user.setAtivo(true);
                    user.setPassword(encodedPassword);

                    return user;
                } else {
                    throw new RuntimeException("Não foi possível obter o ID gerado do usuário");
                }

            } catch (Exception e) {
                throw new RuntimeException("Erro ao criar usuário no banco de dados: " + e.getMessage(), e);
            }

        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Erro inesperado ao criar usuário", e);
        }
    }

    // Método auxiliar para verificar se email já existe
    private boolean emailExists(String email) {
        String sql = "SELECT COUNT(*) FROM users WHERE email = ?";

        try (
                Connection conn = dataSource.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setString(1, email.trim().toLowerCase());
            ResultSet rs = stmt.executeQuery();

            if (rs.next()) {
                int count = rs.getInt(1);
                return count > 0;
            }

            return false;

        } catch (Exception e) {
            System.out.println("Erro ao verificar email: " + e.getMessage());
            return false;
        }
    }
}