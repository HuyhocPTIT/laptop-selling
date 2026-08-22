package com.huy.laptopselling.controller;

import com.huy.laptopselling.dto.DashboardStatsDTO;
import com.huy.laptopselling.entity.Order;
import com.huy.laptopselling.repository.OrderRepository;
import com.huy.laptopselling.repository.ProductRepository;
import com.huy.laptopselling.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @GetMapping("/statistics")
    public ResponseEntity<DashboardStatsDTO> getDashboardStats() {
        List<Order> orders = orderRepository.findAll();
        double totalRevenue = orders.stream()
                .filter(o -> "PAID".equalsIgnoreCase(o.getStatus()) || "COMPLETED".equalsIgnoreCase(o.getStatus()))
                .mapToDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount() : 0.0)
                .sum();

        DashboardStatsDTO statsDTO = new DashboardStatsDTO();
        statsDTO.setTotalOrders(orders.size());
        statsDTO.setTotalRevenue(totalRevenue);
        statsDTO.setTotalUsers(userRepository.count());
        statsDTO.setTotalProducts(productRepository.count());
        return ResponseEntity.ok(statsDTO);
    }
}
