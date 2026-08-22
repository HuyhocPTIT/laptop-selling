package com.huy.laptopselling.dto;

import lombok.Data;

@Data
public class DashboardStatsDTO {
    private double totalRevenue;
    private long totalOrders;
    private long totalProducts;
    private long totalUsers;
}
