package com.huy.laptopselling.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ProductSpecDTO {
    @NotBlank(message = "CPU must not be blank")
    private String cpu;

    @NotNull(message = "RAM must not be null")
    @Min(value = 1, message = "RAM must be greater than 0")
    private Integer ram;

    @NotNull(message = "SSD must not be blank")
    @Min(value = 1, message = "SSD must be greater than 0")
    private Integer ssd;

    private String gpu;
    private String screenSize;
    private Double weight;
    private String battery;
}
