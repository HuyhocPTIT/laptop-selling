package com.huy.laptopselling.service;

import com.huy.laptopselling.dto.OrderItemRequestDTO;
import com.huy.laptopselling.dto.OrderItemResponseDTO;
import com.huy.laptopselling.dto.OrderRequestDTO;
import com.huy.laptopselling.dto.OrderResponseDTO;
import com.huy.laptopselling.entity.*;
import com.huy.laptopselling.exception.BadRequestException;
import com.huy.laptopselling.exception.ResourceNotFoundException;
import com.huy.laptopselling.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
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

    @Transactional
    public OrderResponseDTO createOrder(OrderRequestDTO dto) {
        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();

        User user = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + currentUsername));

        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(dto.getShippingAddress());
        order.setPhoneNumber(dto.getPhoneNumber());
        order.setOrderDate(LocalDate.now());
        order.setStatus("PENDING");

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
        return convertToResponseDTO(order);
    }

    @Transactional
    public OrderResponseDTO updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        order.setStatus(status.toUpperCase());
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
            itemDTO.setQuantity(detail.getQuantity());
            itemDTO.setPrice(detail.getPrice());
            itemDTOs.add(itemDTO);
        }

        dto.setItems(itemDTOs);
        return dto;
    }

    public List<OrderResponseDTO> getAllOrdersForAdmin(){
        List<Order> orders = orderRepository.findAll();
        return orders.stream().map(this::convertToResponseDTO).collect(Collectors.toList());
    }
}