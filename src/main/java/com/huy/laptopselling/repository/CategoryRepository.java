package com.huy.laptopselling.repository;

import com.huy.laptopselling.dto.CategoryCountDTO;
import com.huy.laptopselling.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    Optional<Category> findByNameIgnoreCase(String name);

    @Query("SELECT new com.huy.laptopselling.dto.CategoryCountDTO(c.id, c.name, c.description, COUNT(p)) " +
           "FROM Category c LEFT JOIN Product p ON p.category.id = c.id " +
           "GROUP BY c.id, c.name, c.description")
    List<CategoryCountDTO> findAllWithProductCount();
}
