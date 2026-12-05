package com.huy.laptopselling.repository;

import com.huy.laptopselling.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByProductIdOrderByCreatedAtDesc(Long productId);

    @Query("SELECT r FROM Review r WHERE (:rating IS NULL OR r.rating = :rating) ORDER BY r.createdAt DESC")
    Page<Review> searchReviews(@Param("rating") Float rating, Pageable pageable);

    @Query("SELECT COALESCE(AVG(r.rating), 0), COUNT(r) FROM Review r WHERE r.product.id = :productId")
    List<Object[]> getRatingSummaryByProductId(@Param("productId") Long productId);

    @Query("SELECT r.product.id, COALESCE(AVG(r.rating), 0), COUNT(r) FROM Review r WHERE r.product.id IN :productIds GROUP BY r.product.id")
    List<Object[]> getRatingSummariesByProductIds(@Param("productIds") List<Long> productIds);
}
