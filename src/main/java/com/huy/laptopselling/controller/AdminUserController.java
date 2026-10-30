package com.huy.laptopselling.controller;

import com.huy.laptopselling.dto.UserProfileResponseDTO;
import com.huy.laptopselling.dto.UserRoleUpdateRequestDTO;
import com.huy.laptopselling.service.AdminUserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    @Autowired
    private AdminUserService adminUserService;

    @GetMapping
    public ResponseEntity<Page<UserProfileResponseDTO>> getUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String direction
    ) {
        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<UserProfileResponseDTO> result = adminUserService.searchUsers(keyword, role, pageable);
        return ResponseEntity.ok(result);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Map<String, Object>> updateUserStatus(
            @PathVariable Long id,
            @RequestParam Boolean active
    ) {
        boolean status = adminUserService.updateUserStatus(id, active);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", status ? "Đã mở khóa tài khoản thành công" : "Đã khóa tài khoản thành công");
        response.put("active", status);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/role")
    public ResponseEntity<UserProfileResponseDTO> updateUserRole(
            @PathVariable Long id,
            @Valid @RequestBody UserRoleUpdateRequestDTO dto
    ) {
        UserProfileResponseDTO updated = adminUserService.updateUserRole(id, dto.getRoleName());
        return ResponseEntity.ok(updated);
    }
}
