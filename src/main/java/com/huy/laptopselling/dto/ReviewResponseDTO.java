package com.huy.laptopselling.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class ReviewResponseDTO {
    private Long id;
    private Float rating;
    private String comment;
    private LocalDate createdAt;
    private String username;
    private Long productId;
    private String productName;
}
