package com.huy.laptopselling.repository;

import com.huy.laptopselling.dto.BrandCountDTO;
import com.huy.laptopselling.entity.Brand;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BrandRepository extends JpaRepository<Brand, Long> {

    Optional<Brand> findByNameIgnoreCase(String name);

    @Query("SELECT new com.huy.laptopselling.dto.BrandCountDTO(b.id, b.name, b.description, COUNT(p)) " +
           "FROM Brand b LEFT JOIN Product p ON p.brand.id = b.id " +
           "GROUP BY b.id, b.name, b.description")
    List<BrandCountDTO> findAllWithProductCount();
}
