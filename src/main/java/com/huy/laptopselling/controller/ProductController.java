package com.huy.laptopselling.controller;

import com.huy.laptopselling.dto.ProductRequestDTO;
import com.huy.laptopselling.dto.ProductResponseDTO;
import com.huy.laptopselling.entity.Product;
import com.huy.laptopselling.exception.ResourceNotFoundException;
import com.huy.laptopselling.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    @Autowired
    private ProductService productService;

    @GetMapping({"/{id}"})
    public ResponseEntity<ProductResponseDTO> getProductDetailById(@PathVariable Long id) {
        Product product = productService.getProductById(id);
        if (product != null) {
            return ResponseEntity.ok(productService.convertToResponseDTO(product));
        } else {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }
    }

    @PostMapping
    public ResponseEntity<ProductResponseDTO> createProduct(@Valid @RequestBody ProductRequestDTO productRequestDTO) {
        Product savedProduct = productService.createProduct(productRequestDTO);
        return ResponseEntity.ok(productService.convertToResponseDTO(savedProduct));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponseDTO> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductRequestDTO dto) {
        ProductResponseDTO updatedProduct = productService.updateProduct(id, dto);
        return ResponseEntity.ok(updatedProduct);
    }

    @GetMapping
    public ResponseEntity<Page<ProductResponseDTO>> getAllProducts(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long brandId,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Boolean inStock,
            @RequestParam(defaultValue = "featured") String sortBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Sort sort = resolveProductSort(sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<ProductResponseDTO> dtoPage = productService
                .filterAndMapProducts(name, categoryId, brandId, minPrice, maxPrice, inStock, pageable);
        return ResponseEntity.ok(dtoPage);
    }

    private Sort resolveProductSort(String sortBy) {
        if ("price_asc".equalsIgnoreCase(sortBy)) {
            return Sort.by("basePrice").ascending().and(Sort.by("id").descending());
        }
        if ("price_desc".equalsIgnoreCase(sortBy)) {
            return Sort.by("basePrice").descending().and(Sort.by("id").descending());
        }
        if ("newest".equalsIgnoreCase(sortBy)) {
            return Sort.by("id").descending();
        }
        return Sort.by("id").ascending();
    }
}
