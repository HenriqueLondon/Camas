package com.cencal.sigac.controller;

import com.cencal.sigac.config.JwtUtil;
import com.cencal.sigac.dto.AuthLoginRequest;
import com.cencal.sigac.dto.AuthLoginResponse;
import com.cencal.sigac.entity.User;
import com.cencal.sigac.repository.UserRepository;
import com.cencal.sigac.security.UserDetailsServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserDetailsServiceImpl userDetailsService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthLoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );
            final UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("Utilizador não encontrado"));
            final String jwt = jwtUtil.generateToken(userDetails, user.getRole().name());

            AuthLoginResponse response = new AuthLoginResponse();
            response.setId(user.getId().longValue()); // Converter Integer para Long no response
            response.setToken(jwt);
            response.setType("Bearer");
            response.setEmail(user.getEmail());
            response.setName(user.getName());
            response.setRole(user.getRole().name());
            response.setExpiresIn(jwtUtil.extractExpiration(jwt).getTime());
            return ResponseEntity.ok(response);

        } catch (BadCredentialsException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Email ou password incorretos");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erro ao processar login: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String jwt = authHeader.substring(7);
                String username = jwtUtil.extractUsername(jwt);
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                if (jwtUtil.validateToken(jwt, userDetails)) {
                    User user = userRepository.findByEmail(username)
                            .orElseThrow(() -> new RuntimeException("Utilizador não encontrado"));

                    Map<String, Object> response = new HashMap<>();
                    response.put("valid", true);
                    response.put("email", user.getEmail());
                    response.put("name", user.getName());
                    response.put("role", user.getRole().name());

                    return ResponseEntity.ok(response);
                }
            }

            Map<String, Boolean> response = new HashMap<>();
            response.put("valid", false);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Token inválido");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refreshToken(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String jwt = authHeader.substring(7);
                String username = jwtUtil.extractUsername(jwt);
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                if (jwtUtil.validateToken(jwt, userDetails)) {
                    User user = userRepository.findByEmail(username)
                            .orElseThrow(() -> new RuntimeException("Utilizador não encontrado"));

                    // Gerar novo token
                    final String newJwt = jwtUtil.generateToken(userDetails, user.getRole().name());

                    Map<String, Object> response = new HashMap<>();
                    response.put("token", newJwt);
                    response.put("type", "Bearer");
                    response.put("expiresIn", jwtUtil.extractExpiration(newJwt).getTime());

                    return ResponseEntity.ok(response);
                }
            }

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Token inválido");

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Erro ao renovar token");
        }
    }
}