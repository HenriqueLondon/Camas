package com.cencal.sigac.dto;

import com.cencal.sigac.enums.Role;
import lombok.Data;

@Data
public class EditUserRequest {
    private Integer id;
    private String name;
    private String email;
    private String password;
    private Role role;
    private Boolean ativo; // MUDADO: Boolean em vez de boolean para poder ser null
}