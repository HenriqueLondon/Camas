package com.cencal.sigac.service;

import com.cencal.sigac.dto.AuthLoginRequest;
import com.cencal.sigac.entity.User;
import com.cencal.sigac.enums.Role;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

@Service
public class AuthService {

    private final DataSource dataSource;
    private final PasswordEncoder passwordEncoder;

    public AuthService(DataSource dataSource, PasswordEncoder passwordEncoder) {
        this.dataSource = dataSource;
        this.passwordEncoder = passwordEncoder;
    }

    public String GetPasswordEncoded(String Password) {
        return passwordEncoder.encode(Password);
    }

    public User login(AuthLoginRequest request) {
        String sql = """
            SELECT id, name, ativo, email, password, role
            FROM users
            WHERE email = ?
            LIMIT 1
        """;

        try (
                Connection conn = dataSource.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setString(1, request.getEmail());

            ResultSet rs = stmt.executeQuery();

            if (!rs.next()) {
                throw new RuntimeException("Utilizador não encontrado");
            }

            if (!rs.getBoolean("ativo")) {
                throw new RuntimeException("Conta desativada");
            }

            String passwordHash = rs.getString("password");

            if (!passwordEncoder.matches(request.getPassword(), passwordHash)) {
                throw new RuntimeException("Credenciais inválidas");
            }

            User user = new User();
            user.setId(rs.getInt("id")); // MUDADO: getInt em vez de getLong
            user.setName(rs.getString("name"));
            user.setEmail(rs.getString("email"));
            user.setRole(Role.valueOf(rs.getString("role")));
            user.setAtivo(rs.getBoolean("ativo"));

            return user;

        } catch (Exception e) {
            throw new RuntimeException("Erro no login", e);
        }
    }
}