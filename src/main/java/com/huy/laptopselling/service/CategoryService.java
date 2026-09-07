package com.huy.laptopselling.service;

import com.huy.laptopselling.dto.CategoryCountDTO;
import com.huy.laptopselling.entity.Category;
import com.huy.laptopselling.exception.BadRequestException;
import com.huy.laptopselling.exception.ResourceNotFoundException;
import com.huy.laptopselling.repository.CategoryRepository;
import com.huy.laptopselling.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {
    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public List<CategoryCountDTO> getCategoriesWithCount() {
        return categoryRepository.findAllWithProductCount();
    }

    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
    }

    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }

    public Category updateCategory(Long id, Category categoryDetails) {
        Category category = getCategoryById(id);
        category.setName(categoryDetails.getName());
        category.setDescription(categoryDetails.getDescription());
        return categoryRepository.save(category);
    }

    public void deleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Category not found with id: " + id);
        }

        long productCount = productRepository.countByCategoryId(id);
        if (productCount > 0) {
            throw new BadRequestException("Không thể xóa danh mục đang có " + productCount + " sản phẩm liên kết!");
        }

        categoryRepository.deleteById(id);
    }
}
