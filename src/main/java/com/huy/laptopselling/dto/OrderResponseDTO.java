package com.huy.laptopselling.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class OrderResponseDTO {
    private Long id;
    private LocalDate orderDate;
    private Float totalAmount;
    private String status;
    private String shippingAddress;
    private String phoneNumber;
    private String username;
    private String cancelReason;
    private String paymentMethod;
    private List<OrderItemResponseDTO> items;
}