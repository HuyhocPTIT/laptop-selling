package com.huy.laptopselling.service;

import com.huy.laptopselling.dto.BrandCountDTO;
import com.huy.laptopselling.entity.Brand;
import com.huy.laptopselling.exception.BadRequestException;
import com.huy.laptopselling.exception.ResourceNotFoundException;
import com.huy.laptopselling.repository.BrandRepository;
import com.huy.laptopselling.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BrandService {
    @Autowired
    private BrandRepository brandRepository;

    @Autowired
    private ProductRepository productRepository;

    public List<Brand> getAllBrands() {
        return brandRepository.findAll();
    }

    public List<BrandCountDTO> getBrandsWithCount() {
        return brandRepository.findAllWithProductCount();
    }

    public Brand getBrandById(Long id) {
        return brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));
    }

    public Brand createBrand(Brand brand) {
        return brandRepository.save(brand);
    }

    public Brand updateBrand(Long id, Brand brandDetails) {
        Brand brand = getBrandById(id);
        brand.setName(brandDetails.getName());
        brand.setDescription(brandDetails.getDescription());
        return brandRepository.save(brand);
    }

    public void deleteBrand(Long id) {
        if (!brandRepository.existsById(id)) {
            throw new ResourceNotFoundException("Brand not found with id: " + id);
        }

        long productCount = productRepository.countByBrandId(id);
        if (productCount > 0) {
            throw new BadRequestException("Không thể xóa thương hiệu đang có " + productCount + " sản phẩm liên kết!");
        }

        brandRepository.deleteById(id);
    }
}
