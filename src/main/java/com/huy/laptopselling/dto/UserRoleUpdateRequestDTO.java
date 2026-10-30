package com.huy.laptopselling.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UserRoleUpdateRequestDTO {
    @NotBlank(message = "Tên quyền không được để trống")
    private String roleName;
}
