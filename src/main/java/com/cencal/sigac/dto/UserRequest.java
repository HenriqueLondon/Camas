package com.cencal.sigac.dto;

import com.cencal.sigac.enums.Role;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserRequest {
    @Id
    private int id;

    private String token;

    private String username;

    private String email;

    private Integer ativo;

    private String password;

    private Role role;
}
