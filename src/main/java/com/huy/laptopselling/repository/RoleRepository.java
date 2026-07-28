package com.huy.laptopselling.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.huy.laptopselling.entity.Role;
import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByRoleName(String roleName);
}
