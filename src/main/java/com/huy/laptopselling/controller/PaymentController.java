package com.huy.laptopselling.controller;

import com.huy.laptopselling.entity.Order;
import com.huy.laptopselling.exception.ResourceNotFoundException;
import com.huy.laptopselling.repository.OrderRepository;
import com.huy.laptopselling.service.OrderService;
import com.huy.laptopselling.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
public class PaymentController {
    @Autowired
    private VNPayService vnpayService;

    @Autowired
    private OrderRepository orderRepository;

    @GetMapping("/create-vnpay-url/{orderId}")
    public ResponseEntity<Map<String, String>> createVnpayUrl(@PathVariable Long orderId, HttpServletRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        long totalAmount = order.getTotalAmount().longValue();
        String paymentUrl = vnpayService.createPaymentUrl(orderId, totalAmount, request);

        Map<String, String> response = new HashMap<>();
        response.put("paymentUrl", paymentUrl);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/vnpay-return")
    public ResponseEntity<Map<String, String>> vnpayReturn(
            @RequestParam(value = "vnp_ResponseCode") String responseCode,
            @RequestParam(value = "vnp_TxnRef") String txnRef){

        Map<String, String> result = new HashMap<>();
        Long orderId = Long.parseLong(txnRef);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        // responseCode = "00" -> thanh cong
        if ("00".equals(responseCode)){
            order.setStatus("PAID");
            orderRepository.save(order);

            result.put("status", "SUCCESS");
            result.put("message", "Thanh toan don hang #" + orderId + " thanh cong!");
        } else {
            order.setStatus("FAILED");
            orderRepository.save(order);

            result.put("status", "FAILED");
            result.put("message", "Thanh toan that bai hoac nguoi dung huy giao dich.");
        }
        return ResponseEntity.ok(result);
    }
}
