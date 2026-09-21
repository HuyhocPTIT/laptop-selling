package com.huy.laptopselling.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ProductRequestDTO {
    @NotBlank(message = "Product name must not be blank")
    private String name;

    private String description;
    private String status;
    private String thumbnailUrl;

    @NotNull(message = "Base price is required")
    @Min(value = 0, message = "Base price must be greater than or equal to 0")
    private Double basePrice;

    @NotNull(message = "Stock quantity is required")
    @Min(value = 0, message = "Stock quantity must be non-negative")
    private Integer stockQuantity;

    private Long categoryId;
    private Long brandId;

    private String categoryName;
    private String brandName;

    @Valid
    private ProductSpecDTO productSpec;
}
