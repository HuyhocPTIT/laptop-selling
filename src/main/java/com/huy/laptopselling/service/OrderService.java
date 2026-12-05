package com.huy.laptopselling.service;

import com.huy.laptopselling.dto.OrderCancelRequestDTO;
import com.huy.laptopselling.dto.OrderItemRequestDTO;
import com.huy.laptopselling.dto.OrderItemResponseDTO;
import com.huy.laptopselling.dto.OrderRequestDTO;
import com.huy.laptopselling.dto.OrderResponseDTO;
import com.huy.laptopselling.entity.*;
import com.huy.laptopselling.exception.BadRequestException;
import com.huy.laptopselling.exception.ResourceNotFoundException;
import com.huy.laptopselling.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderDetailRepository orderDetailRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    private boolean isCurrentUserOrAdmin(Order order) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return false;
        }
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) {
            return true;
        }
        String currentUsername = auth.getName();
        return order.getUser() != null && currentUsername.equals(order.getUser().getUsername());
    }

    /**
     * Hoàn lại tồn kho cho các sản phẩm thuộc đơn hàng khi hủy hoặc thanh toán thất bại.
     */
    private void restoreStockForOrder(Order order) {
        List<OrderDetail> details = orderDetailRepository.findByOrderId(order.getId());
        for (OrderDetail detail : details) {
            Product product = detail.getProduct();
            if (product != null) {
                int currentStock = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
                product.setStockQuantity(currentStock + detail.getQuantity());
                productRepository.save(product);
            }
        }
    }

    private boolean isInactiveOrderStatus(String status) {
        return "CANCELLED".equalsIgnoreCase(status) || "FAILED".equalsIgnoreCase(status);
    }

    @Transactional
    public OrderResponseDTO createOrder(OrderRequestDTO dto) {
        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();

        User user = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + currentUsername));

        String paymentMethod = "VNPAY".equalsIgnoreCase(dto.getPaymentMethod()) ? "VNPAY" : "COD";

        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(dto.getShippingAddress());
        order.setPhoneNumber(dto.getPhoneNumber());
        order.setOrderDate(LocalDate.now());
        order.setStatus("PENDING");
        order.setPaymentMethod(paymentMethod);

        Order savedOrder = orderRepository.save(order);
        float totalAmount = 0;

        for (OrderItemRequestDTO item : dto.getItems()) {
            Product product = productRepository.findById(item.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + item.getProductId()));

            if (product.getStockQuantity() < item.getQuantity()) {
                throw new BadRequestException("Sản phẩm '" + product.getName() + "' không đủ số lượng trong kho!");
            }

            product.setStockQuantity(product.getStockQuantity() - item.getQuantity());
            productRepository.save(product);

            OrderDetail orderDetail = new OrderDetail();
            orderDetail.setOrder(savedOrder);
            orderDetail.setProduct(product);
            orderDetail.setQuantity(item.getQuantity());
            orderDetail.setPrice(product.getBasePrice().floatValue());

            orderDetailRepository.save(orderDetail);

            totalAmount += item.getQuantity() * product.getBasePrice().floatValue();
        }

        savedOrder.setTotalAmount(totalAmount);
        Order finalOrder = orderRepository.save(savedOrder);
        return convertToResponseDTO(finalOrder);
    }

    public List<OrderResponseDTO> getOrdersByCurrentUser() {
        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        List<Order> orders = orderRepository.findByUserUsernameOrderByOrderDateDesc(currentUsername);
        return orders.stream().map(this::convertToResponseDTO).collect(Collectors.toList());
    }

    public OrderResponseDTO getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        if (!isCurrentUserOrAdmin(order)) {
            throw new BadRequestException("Bạn không có quyền xem thông tin đơn hàng này!");
        }
        return convertToResponseDTO(order);
    }

    public Order getOrderForVnpayPayment(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        if (!isCurrentUserOrAdmin(order)) {
            throw new BadRequestException("Bạn không có quyền thanh toán đơn hàng này!");
        }
        if (!"PENDING".equalsIgnoreCase(order.getStatus())) {
            throw new BadRequestException("Chỉ có thể thanh toán đơn hàng đang ở trạng thái PENDING!");
        }
        return order;
    }

    @Transactional
    public void handleVnpaySuccess(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        if (!"PAID".equalsIgnoreCase(order.getStatus())) {
            order.setStatus("PAID");
            if (order.getPaymentMethod() == null) {
                order.setPaymentMethod("VNPAY");
            }
            orderRepository.save(order);
        }
    }

    @Transactional
    public void handleVnpayFailed(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        if ("PENDING".equalsIgnoreCase(order.getStatus())) {
            order.setStatus("FAILED");
            order.setCancelReason("Thanh toán VNPay thất bại hoặc bị hủy");
            restoreStockForOrder(order);
            orderRepository.save(order);
        }
    }

    @Transactional
    public OrderResponseDTO cancelOrder(Long orderId, OrderCancelRequestDTO dto) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng với id: " + orderId));

        if (!isCurrentUserOrAdmin(order)) {
            throw new BadRequestException("Bạn không có quyền hủy đơn hàng này!");
        }

        if (!"PENDING".equalsIgnoreCase(order.getStatus())) {
            throw new BadRequestException("Chỉ có thể hủy đơn hàng khi đơn đang ở trạng thái PENDING (chờ xử lý)!");
        }

        order.setStatus("CANCELLED");
        if (dto != null && dto.getCancelReason() != null && !dto.getCancelReason().trim().isEmpty()) {
            order.setCancelReason(dto.getCancelReason().trim());
        }

        restoreStockForOrder(order);

        Order updatedOrder = orderRepository.save(order);
        return convertToResponseDTO(updatedOrder);
    }

    @Transactional
    public OrderResponseDTO updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        String previousStatus = order.getStatus() != null ? order.getStatus().toUpperCase() : "PENDING";
        String nextStatus = status.toUpperCase();

        if (previousStatus.equals(nextStatus)) {
            return convertToResponseDTO(order);
        }

        if (isInactiveOrderStatus(previousStatus)) {
            throw new BadRequestException("Đơn hàng đã ở trạng thái " + previousStatus + ", không thể khôi phục hoặc chuyển trạng thái!");
        }

        if (isInactiveOrderStatus(nextStatus)) {
            restoreStockForOrder(order);
        }

        order.setStatus(nextStatus);
        Order updatedOrder = orderRepository.save(order);
        return convertToResponseDTO(updatedOrder);
    }

    public OrderResponseDTO convertToResponseDTO(Order order) {
        OrderResponseDTO dto = new OrderResponseDTO();
        dto.setId(order.getId());
        dto.setOrderDate(order.getOrderDate());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setStatus(order.getStatus());
        dto.setShippingAddress(order.getShippingAddress());
        dto.setPhoneNumber(order.getPhoneNumber());
        dto.setCancelReason(order.getCancelReason());
        dto.setPaymentMethod(order.getPaymentMethod() != null ? order.getPaymentMethod() : "COD");

        if (order.getUser() != null) {
            dto.setUsername(order.getUser().getUsername());
        }

        List<OrderDetail> details = orderDetailRepository.findByOrderId(order.getId());
        List<OrderItemResponseDTO> itemDTOs = new ArrayList<>();
        for (OrderDetail detail : details) {
            OrderItemResponseDTO itemDTO = new OrderItemResponseDTO();
            itemDTO.setId(detail.getId());
            itemDTO.setProductId(detail.getProduct() != null ? detail.getProduct().getId() : null);
            itemDTO.setProductName(detail.getProduct() != null ? detail.getProduct().getName() : null);
            itemDTO.setThumbnailUrl(detail.getProduct() != null ? detail.getProduct().getThumbnailUrl() : null);
            itemDTO.setQuantity(detail.getQuantity());
            itemDTO.setPrice(detail.getPrice());
            itemDTOs.add(itemDTO);
        }

        dto.setItems(itemDTOs);
        return dto;
    }

    public Page<OrderResponseDTO> getAdminOrders(String keyword, String status, Pageable pageable) {
        String cleanKeyword = (keyword != null && !keyword.trim().isEmpty()) ? keyword.trim() : null;
        String cleanStatus = (status != null && !status.trim().isEmpty()) ? status.trim() : null;
        return orderRepository.searchAdminOrders(cleanKeyword, cleanStatus, pageable)
                .map(this::convertToResponseDTO);
    }

    public List<OrderResponseDTO> getAllOrdersForAdmin() {
        List<Order> orders = orderRepository.findAll();
        return orders.stream().map(this::convertToResponseDTO).collect(Collectors.toList());
    }
}
