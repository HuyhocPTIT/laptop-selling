package com.huy.laptopselling.service;

import com.huy.laptopselling.dto.ReviewRequestDTO;
import com.huy.laptopselling.dto.ReviewResponseDTO;
import com.huy.laptopselling.entity.Product;
import com.huy.laptopselling.entity.Review;
import com.huy.laptopselling.entity.User;
import com.huy.laptopselling.exception.BadRequestException;
import com.huy.laptopselling.exception.ResourceNotFoundException;
import com.huy.laptopselling.repository.ProductRepository;
import com.huy.laptopselling.repository.ReviewRepository;
import com.huy.laptopselling.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReviewService {
    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    public ReviewResponseDTO createReview(ReviewRequestDTO dto){
        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + currentUsername));
        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + dto.getProductId()));

        Review review = new Review();
        review.setUser(user);
        review.setProduct(product);
        review.setRating(dto.getRating());
        review.setComment(dto.getComment());
        review.setCreatedAt(LocalDateTime.now());

        Review savedReview = reviewRepository.save(review);
        return convertToResponseDTO(savedReview);
    }

    public List<ReviewResponseDTO> getReviewsByProduct(Long productId){
        if (!productRepository.existsById(productId)){
            throw new ResourceNotFoundException("Product not found with id: " + productId);
        }

        List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
        return reviews.stream().map(this::convertToResponseDTO).toList();
    }

    public org.springframework.data.domain.Page<ReviewResponseDTO> getAllReviews(Float rating, org.springframework.data.domain.Pageable pageable) {
        org.springframework.data.domain.Page<Review> page = reviewRepository.searchReviews(rating, pageable);
        return page.map(this::convertToResponseDTO);
    }

    public void deleteReview(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));
        reviewRepository.delete(review);
    }

    private boolean isReviewOwnerOrAdmin(Review review) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return false;
        }
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) {
            return true;
        }
        return review.getUser() != null && auth.getName().equals(review.getUser().getUsername());
    }

    public ReviewResponseDTO updateReview(Long id, ReviewRequestDTO dto) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));
        if (!isReviewOwnerOrAdmin(review)) {
            throw new BadRequestException("Bạn không có quyền chỉnh sửa đánh giá này!");
        }
        if (dto.getRating() != null) {
            review.setRating(dto.getRating());
        }
        if (dto.getComment() != null) {
            review.setComment(dto.getComment());
        }
        return convertToResponseDTO(reviewRepository.save(review));
    }

    public void deleteReviewByOwnerOrAdmin(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));
        if (!isReviewOwnerOrAdmin(review)) {
            throw new BadRequestException("Bạn không có quyền xóa đánh giá này!");
        }
        reviewRepository.delete(review);
    }

    private ReviewResponseDTO convertToResponseDTO(Review review) {
        ReviewResponseDTO dto = new ReviewResponseDTO();
        dto.setId(review.getId());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setCreatedAt(LocalDate.from(review.getCreatedAt()));

        if (review.getUser() != null) {
            dto.setUsername(review.getUser().getUsername());
        }
        if (review.getProduct() != null) {
            dto.setProductId(review.getProduct().getId());
            dto.setProductName(review.getProduct().getName());
        }
        return dto;
    }
}
