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
public class EditUserResponse {
    @Id
    private int id;

    private String username;

    private String email;

    private Integer ativo;

    private Role role;

    private String password;
}
