package com.huy.laptopselling.repository;

import com.huy.laptopselling.entity.OrderDetail;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderDetailRepository extends JpaRepository<OrderDetail, Long> {
    List<OrderDetail> findByOrderId(Long orderId);

    @Query("SELECT od.product.id, od.product.name, od.product.thumbnailUrl, " +
           "SUM(od.quantity), SUM(od.price * od.quantity) " +
           "FROM OrderDetail od " +
           "WHERE od.order.status IS NULL OR od.order.status <> 'CANCELLED' " +
           "GROUP BY od.product.id, od.product.name, od.product.thumbnailUrl " +
           "ORDER BY SUM(od.quantity) DESC")
    List<Object[]> findTopSellingProducts(Pageable pageable);

    @Query("SELECT od.product.id, od.product.name, od.product.thumbnailUrl, " +
           "SUM(od.quantity), SUM(od.price * od.quantity) " +
           "FROM OrderDetail od " +
           "WHERE od.order.status IS NULL OR od.order.status <> 'CANCELLED' " +
           "GROUP BY od.product.id, od.product.name, od.product.thumbnailUrl " +
           "ORDER BY SUM(od.price * od.quantity) DESC")
    List<Object[]> findTopSellingProductsByRevenue(Pageable pageable);
}
