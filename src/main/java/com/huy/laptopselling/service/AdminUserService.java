package com.huy.laptopselling.service;

import com.huy.laptopselling.dto.UserProfileResponseDTO;
import com.huy.laptopselling.entity.Role;
import com.huy.laptopselling.entity.User;
import com.huy.laptopselling.exception.ResourceNotFoundException;
import com.huy.laptopselling.repository.RoleRepository;
import com.huy.laptopselling.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminUserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    public Page<UserProfileResponseDTO> searchUsers(String keyword, String roleName, Pageable pageable) {
        Page<User> users = userRepository.searchUsers(keyword, roleName, pageable);
        return users.map(this::convertToProfileDTO);
    }

    @Transactional
    public boolean updateUserStatus(Long userId, Boolean active) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng với ID: " + userId));

        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        if (user.getUsername().equalsIgnoreCase(currentUsername)) {
            throw new IllegalArgumentException("Không thể tự khóa tài khoản của chính mình!");
        }

        user.setActive(active != null ? active : true);
        userRepository.save(user);
        return user.getActive();
    }

    @Transactional
    public UserProfileResponseDTO updateUserRole(Long userId, String roleName) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng với ID: " + userId));

        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        if (user.getUsername().equalsIgnoreCase(currentUsername) && !roleName.toUpperCase().contains("ADMIN")) {
            throw new IllegalArgumentException("Không thể tự gỡ bỏ quyền Quản trị viên của chính mình!");
        }

        // Tìm role theo roleName hoặc ROLE_ + roleName
        String raw = roleName.trim();
        String formatted = raw.toUpperCase().startsWith("ROLE_") ? raw.toUpperCase() : "ROLE_" + raw.toUpperCase();
        String simple = raw.toUpperCase().replace("ROLE_", "");

        Role role = roleRepository.findByRoleName(formatted)
                .or(() -> roleRepository.findByRoleName(simple))
                .or(() -> roleRepository.findByRoleName(raw))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy quyền: " + roleName));

        user.setRole(role);
        User updated = userRepository.save(user);
        return convertToProfileDTO(updated);
    }

    public UserProfileResponseDTO convertToProfileDTO(User user) {
        UserProfileResponseDTO dto = new UserProfileResponseDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setFullName(user.getFullName());
        dto.setPhone(user.getPhone());
        dto.setAddress(user.getAddress());
        dto.setActive(user.getActive() == null || user.getActive());
        dto.setCreatedAt(user.getCreatedAt());
        if (user.getRole() != null) {
            dto.setRoleName(user.getRole().getRoleName());
        }
        return dto;
    }
}
