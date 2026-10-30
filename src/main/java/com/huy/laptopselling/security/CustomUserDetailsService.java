package com.huy.laptopselling.security;

import com.huy.laptopselling.entity.User;
import com.huy.laptopselling.exception.ResourceNotFoundException;
import com.huy.laptopselling.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        // 1. Tìm user trong DB bằng username
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));

        // 2. Xử lý tên Role: Đảm bảo luôn có prefix "ROLE_" cho Spring Security nhận diện
        String rawRole = (user.getRole() != null && user.getRole().getRoleName() != null)
                ? user.getRole().getRoleName()
                : "CUSTOMER";

        String roleName = rawRole.startsWith("ROLE_") ? rawRole : "ROLE_" + rawRole;

        boolean enabled = user.getActive() == null || Boolean.TRUE.equals(user.getActive());

        // 3. Trả về đối tượng UserDetails chuẩn của Spring Security có kiểm tra trạng thái hoạt động
        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPassword(),
                enabled, // enabled
                true,    // accountNonExpired
                true,    // credentialsNonExpired
                true,    // accountNonLocked
                Collections.singletonList(new SimpleGrantedAuthority(roleName))
        );
    }
}