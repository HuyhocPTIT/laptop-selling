package com.huy.laptopselling.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BrandCountDTO {
    private Long id;
    private String name;
    private String description;
    private Long productCount;
}
