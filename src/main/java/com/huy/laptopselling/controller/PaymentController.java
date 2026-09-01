package com.huy.laptopselling.controller;

import com.huy.laptopselling.entity.Order;
import com.huy.laptopselling.exception.ResourceNotFoundException;
import com.huy.laptopselling.repository.OrderRepository;
import com.huy.laptopselling.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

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
    public void vnpayReturn(@RequestParam Map<String, String> allParams, HttpServletResponse response) throws IOException {
        String responseCode = allParams.get("vnp_ResponseCode");
        String txnRef = allParams.get("vnp_TxnRef");

        if (txnRef == null || responseCode == null) {
            response.sendRedirect("/pages/payment-result.html?status=FAILED&message=" + URLEncoder.encode("Thiếu thông tin giao dịch từ VNPay.", StandardCharsets.UTF_8));
            return;
        }

        boolean isValidChecksum = vnpayService.verifyCallback(allParams);
        if (!isValidChecksum) {
            response.sendRedirect("/pages/payment-result.html?status=FAILED&message=" + URLEncoder.encode("Chữ ký VNPay không hợp lệ (Invalid Checksum).", StandardCharsets.UTF_8));
            return;
        }

        Long orderId = Long.parseLong(txnRef);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if ("00".equals(responseCode)) {
            order.setStatus("PAID");
            orderRepository.save(order);

            response.sendRedirect("/pages/payment-result.html?status=SUCCESS&orderId=" + orderId + "&vnp_ResponseCode=00&vnp_TxnRef=" + txnRef);
        } else {
            order.setStatus("FAILED");
            orderRepository.save(order);

            response.sendRedirect("/pages/payment-result.html?status=FAILED&orderId=" + orderId + "&vnp_ResponseCode=" + responseCode + "&vnp_TxnRef=" + txnRef);
        }
    }
}
