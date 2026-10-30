package com.huy.laptopselling.controller;

import com.huy.laptopselling.dto.DashboardStatsDTO;
import com.huy.laptopselling.dto.MonthlyRevenueDTO;
import com.huy.laptopselling.dto.TopProductDTO;
import com.huy.laptopselling.service.AdminReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AdminReportService adminReportService;

    @GetMapping(value = {"/statistics", "/reports/stats"})
    public ResponseEntity<DashboardStatsDTO> getDashboardStats() {
        return ResponseEntity.ok(adminReportService.getDashboardStats());
    }

    @GetMapping("/reports/top-products")
    public ResponseEntity<List<TopProductDTO>> getTopProducts(
            @RequestParam(defaultValue = "5") int limit,
            @RequestParam(defaultValue = "quantity") String sortBy
    ) {
        return ResponseEntity.ok(adminReportService.getTopProducts(limit, sortBy));
    }

    @GetMapping("/reports/revenue")
    public ResponseEntity<List<com.huy.laptopselling.dto.RevenueReportItemDTO>> getRevenueReport(
            @RequestParam(defaultValue = "month") String period,
            @RequestParam(required = false) Integer year
    ) {
        return ResponseEntity.ok(adminReportService.getRevenueReport(period, year));
    }

    @PostMapping("/reports/seed-sample-orders")
    public ResponseEntity<java.util.Map<String, Object>> seedSampleOrders() {
        int count = adminReportService.seedSampleOrders();
        java.util.Map<String, Object> res = new java.util.HashMap<>();
        res.put("success", true);
        res.put("message", "Đã tạo thành công " + count + " đơn hàng mẫu!");
        res.put("totalOrdersCreated", count);
        return ResponseEntity.ok(res);
    }

    @GetMapping("/reports/revenue-by-month")
    public ResponseEntity<List<MonthlyRevenueDTO>> getRevenueByMonth(
            @RequestParam(required = false) Integer year
    ) {
        int targetYear = (year != null) ? year : LocalDate.now().getYear();
        return ResponseEntity.ok(adminReportService.getMonthlyRevenue(targetYear));
    }
}
