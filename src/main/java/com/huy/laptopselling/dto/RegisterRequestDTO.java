package com.huy.laptopselling.dto;

import lombok.Data;

@Data
public class RegisterRequestDTO {
    private String username;
    private String password;
    private String email;
    private String fullName;
    private String phone;
    private String address;
}
