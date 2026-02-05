package com.cencal.sigac.controller;

import com.cencal.sigac.dto.EditUserRequest;
import com.cencal.sigac.dto.UserResponse;
import com.cencal.sigac.entity.User;
import com.cencal.sigac.enums.Role;
import com.cencal.sigac.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final UserService userService;

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<UserResponse> users = userService.getAllUsers().stream()
                .map(UserResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Integer id) {
        User user = userService.getUserById(id);
        return ResponseEntity.ok(new UserResponse(user));
    }

    @PostMapping
    public ResponseEntity<UserResponse> createUser(@RequestBody EditUserRequest request) {
        // Para criação, ID deve ser null
        request.setId(null);
        User createdUser = userService.editUser(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new UserResponse(createdUser));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponse> updateUser(@PathVariable Integer id,
                                                   @RequestBody EditUserRequest request) {
        // Usar o ID do path
        request.setId(id);
        User updatedUser = userService.editUser(request);
        return ResponseEntity.ok(new UserResponse(updatedUser));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Integer id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<UserResponse> updateUserStatus(@PathVariable Integer id,
                                                         @RequestParam Boolean ativo) {
        User updatedUser = userService.updateUserStatus(id, ativo);
        return ResponseEntity.ok(new UserResponse(updatedUser));
    }

    @GetMapping("/role/{role}")
    public ResponseEntity<List<UserResponse>> getUsersByRole(@PathVariable Role role) {
        List<UserResponse> users = userService.getUsersByRole(role).stream()
                .map(UserResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @GetMapping("/check-admin/{id}")
    public ResponseEntity<Boolean> isAdmin(@PathVariable Integer id) {
        boolean isAdmin = userService.isAdmin(id);
        return ResponseEntity.ok(isAdmin);
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<UserResponse> getUserByEmail(@PathVariable String email) {
        return userService.findByEmail(email)
                .map(user -> ResponseEntity.ok(new UserResponse(user)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/active")
    public ResponseEntity<List<UserResponse>> getActiveUsers() {
        List<UserResponse> users = userService.getActiveUsers().stream()
                .map(UserResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @GetMapping("/search")
    public ResponseEntity<List<UserResponse>> searchUsers(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) Role role) {

        List<User> allUsers = userService.getAllUsers();

        List<User> filteredUsers = allUsers.stream()
                .filter(user -> {
                    boolean matches = true;

                    if (name != null && !name.trim().isEmpty()) {
                        matches = matches && user.getName().toLowerCase()
                                .contains(name.toLowerCase().trim());
                    }

                    if (email != null && !email.trim().isEmpty()) {
                        matches = matches && user.getEmail().toLowerCase()
                                .contains(email.toLowerCase().trim());
                    }

                    if (role != null) {
                        matches = matches && user.getRole() == role;
                    }

                    return matches;
                })
                .collect(Collectors.toList());

        List<UserResponse> users = filteredUsers.stream()
                .map(UserResponse::new)
                .collect(Collectors.toList());

        return ResponseEntity.ok(users);
    }

    // Health check
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("User API is working!");
    }
}