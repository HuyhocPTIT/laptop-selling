package com.huy.laptopselling.dto;

import lombok.Data;

@Data
public class OrderItemResponseDTO {
    private Long id;
    private Long productId;
    private String productName;
    private String thumbnailUrl;
    private Integer quantity;
    private Float price;
}
