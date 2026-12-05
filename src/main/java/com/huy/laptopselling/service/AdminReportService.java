package com.huy.laptopselling.service;

import com.huy.laptopselling.dto.DashboardStatsDTO;
import com.huy.laptopselling.dto.MonthlyRevenueDTO;
import com.huy.laptopselling.dto.TopProductDTO;
import com.huy.laptopselling.entity.Order;
import com.huy.laptopselling.repository.OrderDetailRepository;
import com.huy.laptopselling.repository.OrderRepository;
import com.huy.laptopselling.repository.ProductRepository;
import com.huy.laptopselling.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class AdminReportService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderDetailRepository orderDetailRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    public DashboardStatsDTO getDashboardStats() {
        List<Order> orders = orderRepository.findAll();
        double totalRevenue = orders.stream()
                .filter(o -> o.getStatus() == null || (!"CANCELLED".equalsIgnoreCase(o.getStatus()) && !"FAILED".equalsIgnoreCase(o.getStatus())))
                .mapToDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount() : 0.0)
                .sum();

        DashboardStatsDTO statsDTO = new DashboardStatsDTO();
        statsDTO.setTotalOrders(orders.size());
        statsDTO.setTotalRevenue(totalRevenue);
        statsDTO.setTotalUsers(userRepository.count());
        statsDTO.setTotalProducts(productRepository.count());
        return statsDTO;
    }

    public List<TopProductDTO> getTopProducts(int limit) {
        return getTopProducts(limit, "quantity");
    }

    public List<TopProductDTO> getTopProducts(int limit, String sortBy) {
        if (limit <= 0) limit = 5;
        boolean sortByRevenue = "revenue".equalsIgnoreCase(sortBy);
        List<Object[]> rawList = sortByRevenue
                ? orderDetailRepository.findTopSellingProductsByRevenue(PageRequest.of(0, limit))
                : orderDetailRepository.findTopSellingProducts(PageRequest.of(0, limit));

        List<TopProductDTO> result = new ArrayList<>();

        for (Object[] row : rawList) {
            Long productId = row[0] != null ? ((Number) row[0]).longValue() : null;
            String productName = row[1] != null ? row[1].toString() : "";
            String thumbnailUrl = row[2] != null ? row[2].toString() : null;
            Long totalSold = row[3] != null ? ((Number) row[3]).longValue() : 0L;
            Double totalRevenue = row[4] != null ? ((Number) row[4]).doubleValue() : 0.0;

            result.add(TopProductDTO.builder()
                    .productId(productId)
                    .productName(productName)
                    .thumbnailUrl(thumbnailUrl)
                    .totalSold(totalSold)
                    .totalRevenue(totalRevenue)
                    .build());
        }
        return result;
    }

    public List<MonthlyRevenueDTO> getMonthlyRevenue(int year) {
        LocalDate startDate = LocalDate.of(year, 1, 1);
        LocalDate endDate = LocalDate.of(year, 12, 31);
        List<Order> orders = orderRepository.findValidOrdersBetweenDates(startDate, endDate);

        List<MonthlyRevenueDTO> monthlyList = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            monthlyList.add(MonthlyRevenueDTO.builder()
                    .month(m)
                    .revenue(0.0)
                    .totalOrders(0L)
                    .build());
        }

        for (Order order : orders) {
            if (order.getOrderDate() != null) {
                int month = order.getOrderDate().getMonthValue();
                if (month >= 1 && month <= 12) {
                    MonthlyRevenueDTO item = monthlyList.get(month - 1);
                    double amount = order.getTotalAmount() != null ? order.getTotalAmount() : 0.0;
                    item.setRevenue(item.getRevenue() + amount);
                    item.setTotalOrders(item.getTotalOrders() + 1);
                }
            }
        }

        return monthlyList;
    }

    public List<com.huy.laptopselling.dto.RevenueReportItemDTO> getRevenueReport(String period, Integer year) {
        int targetYear = (year != null) ? year : LocalDate.now().getYear();
        String p = (period != null) ? period.toLowerCase().trim() : "month";

        List<com.huy.laptopselling.dto.RevenueReportItemDTO> result = new ArrayList<>();

        switch (p) {
            case "day": {
                // 7 ngày gần nhất đến hôm nay
                LocalDate today = LocalDate.now();
                LocalDate startDate = today.minusDays(6);
                List<Order> orders = orderRepository.findValidOrdersBetweenDates(startDate, today);

                java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("dd/MM");
                for (int i = 0; i < 7; i++) {
                    LocalDate d = startDate.plusDays(i);
                    result.add(com.huy.laptopselling.dto.RevenueReportItemDTO.builder()
                            .label(d.format(formatter))
                            .revenue(0.0)
                            .totalOrders(0L)
                            .build());
                }

                for (Order o : orders) {
                    if (o.getOrderDate() != null) {
                        long diff = java.time.temporal.ChronoUnit.DAYS.between(startDate, o.getOrderDate());
                        if (diff >= 0 && diff < 7) {
                            var item = result.get((int) diff);
                            item.setRevenue(item.getRevenue() + (o.getTotalAmount() != null ? o.getTotalAmount() : 0.0));
                            item.setTotalOrders(item.getTotalOrders() + 1);
                        }
                    }
                }
                break;
            }

            case "week": {
                // 4 tuần gần nhất (mỗi tuần 7 ngày)
                LocalDate today = LocalDate.now();
                LocalDate startDate = today.minusDays(27);
                List<Order> orders = orderRepository.findValidOrdersBetweenDates(startDate, today);

                for (int w = 1; w <= 4; w++) {
                    result.add(com.huy.laptopselling.dto.RevenueReportItemDTO.builder()
                            .label("Tuần " + w)
                            .revenue(0.0)
                            .totalOrders(0L)
                            .build());
                }

                for (Order o : orders) {
                    if (o.getOrderDate() != null) {
                        long days = java.time.temporal.ChronoUnit.DAYS.between(startDate, o.getOrderDate());
                        int weekIndex = (int) (days / 7);
                        if (weekIndex >= 0 && weekIndex < 4) {
                            var item = result.get(weekIndex);
                            item.setRevenue(item.getRevenue() + (o.getTotalAmount() != null ? o.getTotalAmount() : 0.0));
                            item.setTotalOrders(item.getTotalOrders() + 1);
                        }
                    }
                }
                break;
            }

            case "quarter": {
                // 4 quý của năm targetYear
                LocalDate startDate = LocalDate.of(targetYear, 1, 1);
                LocalDate endDate = LocalDate.of(targetYear, 12, 31);
                List<Order> orders = orderRepository.findValidOrdersBetweenDates(startDate, endDate);

                for (int q = 1; q <= 4; q++) {
                    result.add(com.huy.laptopselling.dto.RevenueReportItemDTO.builder()
                            .label("Quý " + q)
                            .revenue(0.0)
                            .totalOrders(0L)
                            .build());
                }

                for (Order o : orders) {
                    if (o.getOrderDate() != null) {
                        int month = o.getOrderDate().getMonthValue();
                        int qIndex = (month - 1) / 3;
                        if (qIndex >= 0 && qIndex < 4) {
                            var item = result.get(qIndex);
                            item.setRevenue(item.getRevenue() + (o.getTotalAmount() != null ? o.getTotalAmount() : 0.0));
                            item.setTotalOrders(item.getTotalOrders() + 1);
                        }
                    }
                }
                break;
            }

            case "year": {
                // 5 năm gần nhất đến targetYear
                int startYear = targetYear - 4;
                LocalDate startDate = LocalDate.of(startYear, 1, 1);
                LocalDate endDate = LocalDate.of(targetYear, 12, 31);
                List<Order> orders = orderRepository.findValidOrdersBetweenDates(startDate, endDate);

                for (int y = startYear; y <= targetYear; y++) {
                    result.add(com.huy.laptopselling.dto.RevenueReportItemDTO.builder()
                            .label(String.valueOf(y))
                            .revenue(0.0)
                            .totalOrders(0L)
                            .build());
                }

                for (Order o : orders) {
                    if (o.getOrderDate() != null) {
                        int oYear = o.getOrderDate().getYear();
                        int yIndex = oYear - startYear;
                        if (yIndex >= 0 && yIndex < 5) {
                            var item = result.get(yIndex);
                            item.setRevenue(item.getRevenue() + (o.getTotalAmount() != null ? o.getTotalAmount() : 0.0));
                            item.setTotalOrders(item.getTotalOrders() + 1);
                        }
                    }
                }
                break;
            }

            case "month":
            default: {
                // 12 tháng của năm targetYear
                LocalDate startDate = LocalDate.of(targetYear, 1, 1);
                LocalDate endDate = LocalDate.of(targetYear, 12, 31);
                List<Order> orders = orderRepository.findValidOrdersBetweenDates(startDate, endDate);

                for (int m = 1; m <= 12; m++) {
                    result.add(com.huy.laptopselling.dto.RevenueReportItemDTO.builder()
                            .label("T" + m)
                            .revenue(0.0)
                            .totalOrders(0L)
                            .build());
                }

                for (Order o : orders) {
                    if (o.getOrderDate() != null) {
                        int m = o.getOrderDate().getMonthValue();
                        if (m >= 1 && m <= 12) {
                            var item = result.get(m - 1);
                            item.setRevenue(item.getRevenue() + (o.getTotalAmount() != null ? o.getTotalAmount() : 0.0));
                            item.setTotalOrders(item.getTotalOrders() + 1);
                        }
                    }
                }
                break;
            }
        }

        return result;
    }

    @org.springframework.transaction.annotation.Transactional
    public int seedSampleOrders() {
        List<com.huy.laptopselling.entity.Product> products = productRepository.findAll();
        if (products.isEmpty()) {
            return 0;
        }

        com.huy.laptopselling.entity.User customer = userRepository.findByUsername("customer")
                .or(() -> userRepository.findAll().stream().findFirst())
                .orElse(null);

        if (customer == null) {
            return 0;
        }

        LocalDate today = LocalDate.now();
        List<LocalDate> sampleDates = new ArrayList<>();

        // Năm 2024 & 2025
        sampleDates.add(LocalDate.of(2024, 6, 15));
        sampleDates.add(LocalDate.of(2024, 11, 20));
        sampleDates.add(LocalDate.of(2025, 4, 10));
        sampleDates.add(LocalDate.of(2025, 8, 25));
        sampleDates.add(LocalDate.of(2025, 12, 12));

        // Năm 2026: Các tháng từ T1 đến T9
        sampleDates.add(LocalDate.of(2026, 1, 15));
        sampleDates.add(LocalDate.of(2026, 1, 28));
        sampleDates.add(LocalDate.of(2026, 2, 14));
        sampleDates.add(LocalDate.of(2026, 2, 26));
        sampleDates.add(LocalDate.of(2026, 3, 10));
        sampleDates.add(LocalDate.of(2026, 3, 25));
        sampleDates.add(LocalDate.of(2026, 4, 12));
        sampleDates.add(LocalDate.of(2026, 4, 28));
        sampleDates.add(LocalDate.of(2026, 5, 8));
        sampleDates.add(LocalDate.of(2026, 5, 22));
        sampleDates.add(LocalDate.of(2026, 6, 16));
        sampleDates.add(LocalDate.of(2026, 6, 30));
        sampleDates.add(LocalDate.of(2026, 7, 11));
        sampleDates.add(LocalDate.of(2026, 7, 26));
        sampleDates.add(LocalDate.of(2026, 8, 9));
        sampleDates.add(LocalDate.of(2026, 8, 24));
        sampleDates.add(LocalDate.of(2026, 9, 14));
        sampleDates.add(LocalDate.of(2026, 9, 28));

        // 4 tuần qua & 7 ngày gần nhất đến hôm nay
        sampleDates.add(today.minusDays(25));
        sampleDates.add(today.minusDays(18));
        sampleDates.add(today.minusDays(11));
        sampleDates.add(today.minusDays(6));
        sampleDates.add(today.minusDays(5));
        sampleDates.add(today.minusDays(4));
        sampleDates.add(today.minusDays(3));
        sampleDates.add(today.minusDays(2));
        sampleDates.add(today.minusDays(1));
        sampleDates.add(today);

        int count = 0;
        int prodSize = products.size();

        for (int i = 0; i < sampleDates.size(); i++) {
            LocalDate date = sampleDates.get(i);
            var p1 = products.get(i % prodSize);
            var p2 = products.get((i + 1) % prodSize);

            int q1 = (i % 3) + 1;
            float price1 = (float) (p1.getBasePrice() != null ? p1.getBasePrice() : 20000000.0);
            float total = price1 * q1;

            boolean hasSecondItem = (i % 2 == 0) && (prodSize > 1);
            int q2 = 1;
            float price2 = (float) (p2.getBasePrice() != null ? p2.getBasePrice() : 25000000.0);
            if (hasSecondItem) {
                total += price2 * q2;
            }

            com.huy.laptopselling.entity.Order order = new com.huy.laptopselling.entity.Order();
            order.setOrderDate(date);
            order.setUser(customer);
            order.setStatus("PAID");
            order.setTotalAmount(total);
            order.setShippingAddress("Số " + (10 + i) + " Cầu Giấy, Hà Nội");
            order.setPhoneNumber(customer.getPhone() != null ? customer.getPhone() : "0912345678");

            order = orderRepository.save(order);

            com.huy.laptopselling.entity.OrderDetail od1 = new com.huy.laptopselling.entity.OrderDetail();
            od1.setOrder(order);
            od1.setProduct(p1);
            od1.setQuantity(q1);
            od1.setPrice(price1);
            orderDetailRepository.save(od1);

            if (hasSecondItem) {
                com.huy.laptopselling.entity.OrderDetail od2 = new com.huy.laptopselling.entity.OrderDetail();
                od2.setOrder(order);
                od2.setProduct(p2);
                od2.setQuantity(q2);
                od2.setPrice(price2);
                orderDetailRepository.save(od2);
            }

            count++;
        }

        return count;
    }
}
