package com.huy.laptopselling.dto;

import lombok.Data;

@Data
public class UserProfileResponseDTO {
    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String phone;
    private String address;
    private String roleName;
    private Boolean active;
    private java.time.LocalDateTime createdAt;
}
