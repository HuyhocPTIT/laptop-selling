package com.huy.laptopselling.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RevenueReportItemDTO {
    private String label;
    private Double revenue;
    private Long totalOrders;
}
