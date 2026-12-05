package com.huy.laptopselling.repository;

import com.huy.laptopselling.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserUsernameOrderByOrderDateDesc(String username);

    @Query("SELECT o FROM Order o LEFT JOIN o.user u WHERE " +
            "(:status IS NULL OR :status = '' OR UPPER(:status) = 'ALL' OR UPPER(o.status) = UPPER(:status)) AND " +
            "(:keyword IS NULL OR :keyword = '' OR " +
            "CAST(o.id AS string) LIKE CONCAT('%', :keyword, '%') OR " +
            "(u IS NOT NULL AND LOWER(u.username) LIKE LOWER(CONCAT('%', :keyword, '%'))) OR " +
            "LOWER(COALESCE(o.phoneNumber, '')) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(COALESCE(o.shippingAddress, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Order> searchAdminOrders(
            @Param("keyword") String keyword,
            @Param("status") String status,
            Pageable pageable);

    @Query("SELECT o FROM Order o WHERE o.orderDate >= :startDate AND o.orderDate <= :endDate AND (o.status IS NULL OR (o.status <> 'CANCELLED' AND o.status <> 'FAILED'))")
    List<Order> findValidOrdersBetweenDates(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
