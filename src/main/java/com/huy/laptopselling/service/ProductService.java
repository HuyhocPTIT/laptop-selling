package com.huy.laptopselling.service;

import com.huy.laptopselling.dto.ProductRequestDTO;
import com.huy.laptopselling.dto.ProductResponseDTO;
import com.huy.laptopselling.dto.ProductSpecDTO;
import com.huy.laptopselling.entity.Brand;
import com.huy.laptopselling.entity.Category;
import com.huy.laptopselling.entity.Product;
import com.huy.laptopselling.entity.ProductSpec;
import com.huy.laptopselling.exception.ResourceNotFoundException;
import com.huy.laptopselling.repository.BrandRepository;
import com.huy.laptopselling.repository.CategoryRepository;
import com.huy.laptopselling.repository.ProductRepository;
import com.huy.laptopselling.repository.ProductSpecRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


@Service
public class ProductService {
    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private BrandRepository brandRepository;

    @Autowired
    private ProductSpecRepository productSpecRepository;

    public Product getProductById(Long id) {
        return productRepository.findById(id).orElse(null);
    }

    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }
        productRepository.deleteById(id);
    }

    @Transactional
    public ProductResponseDTO updateProduct(Long id, ProductRequestDTO dto) {
        Product existingProduct = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        if (dto.getName() != null) existingProduct.setName(dto.getName());
        if (dto.getDescription() != null) existingProduct.setDescription(dto.getDescription());
        if (dto.getStatus() != null) existingProduct.setStatus(dto.getStatus());
        if (dto.getBasePrice() != null) existingProduct.setBasePrice(dto.getBasePrice());
        if (dto.getStockQuantity() != null) existingProduct.setStockQuantity(dto.getStockQuantity());
        if (dto.getThumbnailUrl() != null) existingProduct.setThumbnailUrl(dto.getThumbnailUrl());

        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));
            existingProduct.setCategory(category);
        } else if (dto.getCategoryName() != null && !dto.getCategoryName().trim().isEmpty()) {
            String catName = dto.getCategoryName().trim();
            Category category = categoryRepository.findByNameIgnoreCase(catName)
                    .orElseGet(() -> {
                        Category newCat = new Category();
                        newCat.setName(catName);
                        return categoryRepository.save(newCat);
                    });
            existingProduct.setCategory(category);
        }

        if (dto.getBrandId() != null) {
            Brand brand = brandRepository.findById(dto.getBrandId())
                    .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + dto.getBrandId()));
            existingProduct.setBrand(brand);
        } else if (dto.getBrandName() != null && !dto.getBrandName().trim().isEmpty()) {
            String brName = dto.getBrandName().trim();
            Brand brand = brandRepository.findByNameIgnoreCase(brName)
                    .orElseGet(() -> {
                        Brand newBrand = new Brand();
                        newBrand.setName(brName);
                        return brandRepository.save(newBrand);
                    });
            existingProduct.setBrand(brand);
        }

        if (dto.getProductSpec() != null) {
            ProductSpec spec = existingProduct.getProductSpec();
            if (spec == null) {
                spec = new ProductSpec();
                spec.setProduct(existingProduct);
            }
            if (dto.getProductSpec().getCpu() != null) spec.setCpu(dto.getProductSpec().getCpu());
            if (dto.getProductSpec().getRam() != null) spec.setRam(dto.getProductSpec().getRam());
            if (dto.getProductSpec().getSsd() != null) spec.setSsd(dto.getProductSpec().getSsd());
            if (dto.getProductSpec().getGpu() != null) spec.setGpu(dto.getProductSpec().getGpu());
            if (dto.getProductSpec().getScreenSize() != null) spec.setScreenSize(dto.getProductSpec().getScreenSize());
            if (dto.getProductSpec().getWeight() != null) spec.setWeight(dto.getProductSpec().getWeight());
            if (dto.getProductSpec().getBattery() != null) spec.setBattery(dto.getProductSpec().getBattery());

            productSpecRepository.save(spec);
            existingProduct.setProductSpec(spec);
        }

        Product updatedProduct = productRepository.save(existingProduct);
        return convertToResponseDTO(updatedProduct);
    }

    public Page<Product> filterProducts(String name, Long categoryId, Long brandId, Double minPrice, Double maxPrice, Pageable pageable) {
        return productRepository.filterProducts(name, categoryId, brandId, minPrice, maxPrice, pageable);
    }

    public ProductResponseDTO convertToResponseDTO(Product product) {
        ProductResponseDTO dto = new ProductResponseDTO();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setStatus(product.getStatus());
        dto.setBasePrice(product.getBasePrice());
        dto.setStockQuantity(product.getStockQuantity());
        dto.setThumbnailUrl(product.getThumbnailUrl());

        if (product.getCategory() != null) {
            dto.setCategoryName(product.getCategory().getName());
        }
        if (product.getBrand() != null) {
            dto.setBrandName(product.getBrand().getName());
        }

        if (product.getProductSpec() != null) {
            ProductSpec spec = product.getProductSpec();
            ProductSpecDTO specDTO = new ProductSpecDTO();
            specDTO.setCpu(spec.getCpu());
            specDTO.setRam(spec.getRam());
            specDTO.setSsd(spec.getSsd());
            specDTO.setGpu(spec.getGpu());
            specDTO.setScreenSize(spec.getScreenSize());
            specDTO.setWeight(spec.getWeight());
            specDTO.setBattery(spec.getBattery());

            dto.setProductSpec(specDTO);
        }
        return dto;
    }

    @Transactional
    public Product createProduct(ProductRequestDTO dto) {
        Product product = new Product();
        product.setName(dto.getName());
        product.setDescription(dto.getDescription());
        product.setStatus(dto.getStatus());
        product.setBasePrice(dto.getBasePrice());
        product.setStockQuantity(dto.getStockQuantity());
        product.setThumbnailUrl(dto.getThumbnailUrl());

        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));
            product.setCategory(category);
        } else if (dto.getCategoryName() != null && !dto.getCategoryName().trim().isEmpty()) {
            String catName = dto.getCategoryName().trim();
            Category category = categoryRepository.findByNameIgnoreCase(catName)
                    .orElseGet(() -> {
                        Category newCat = new Category();
                        newCat.setName(catName);
                        return categoryRepository.save(newCat);
                    });
            product.setCategory(category);
        }

        if (dto.getBrandId() != null) {
            Brand brand = brandRepository.findById(dto.getBrandId())
                    .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + dto.getBrandId()));
            product.setBrand(brand);
        } else if (dto.getBrandName() != null && !dto.getBrandName().trim().isEmpty()) {
            String brName = dto.getBrandName().trim();
            Brand brand = brandRepository.findByNameIgnoreCase(brName)
                    .orElseGet(() -> {
                        Brand newBrand = new Brand();
                        newBrand.setName(brName);
                        return brandRepository.save(newBrand);
                    });
            product.setBrand(brand);
        }

        Product savedProduct = productRepository.save(product);

        if (dto.getProductSpec() != null) {
            ProductSpec spec = new ProductSpec();
            spec.setCpu(dto.getProductSpec().getCpu());
            spec.setRam(dto.getProductSpec().getRam());
            spec.setSsd(dto.getProductSpec().getSsd());
            spec.setGpu(dto.getProductSpec().getGpu());
            spec.setScreenSize(dto.getProductSpec().getScreenSize());
            spec.setWeight(dto.getProductSpec().getWeight());
            spec.setBattery(dto.getProductSpec().getBattery());
            spec.setProduct(savedProduct);
            productSpecRepository.save(spec);
            savedProduct.setProductSpec(spec);
        }
        return savedProduct;
    }
}
