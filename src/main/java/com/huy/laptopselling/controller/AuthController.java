package com.huy.laptopselling.controller;

import com.huy.laptopselling.dto.AuthResponseDTO;
import com.huy.laptopselling.dto.ChangePasswordRequestDTO;
import com.huy.laptopselling.dto.ForgotPasswordRequestDTO;
import com.huy.laptopselling.dto.LoginDTO;
import com.huy.laptopselling.dto.RegisterRequestDTO;
import com.huy.laptopselling.dto.ResetPasswordRequestDTO;
import com.huy.laptopselling.entity.PasswordResetToken;
import com.huy.laptopselling.entity.Role;
import com.huy.laptopselling.entity.User;
import com.huy.laptopselling.exception.BadRequestException;
import com.huy.laptopselling.repository.PasswordResetTokenRepository;
import com.huy.laptopselling.repository.RoleRepository;
import com.huy.laptopselling.repository.UserRepository;
import com.huy.laptopselling.security.JwtTokenProvider;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @PostMapping("/register")
    public ResponseEntity<String> registerUser(@Valid @RequestBody RegisterRequestDTO dto) {
        if (userRepository.existsByUsername(dto.getUsername())) {
            throw new BadRequestException("Username is already taken");
        }

        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new BadRequestException("Email is already in use");
        }

        User user = new User();
        user.setUsername(dto.getUsername());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setEmail(dto.getEmail());
        user.setFullName(dto.getFullName());
        user.setPhone(dto.getPhone());
        user.setAddress(dto.getAddress());

        Role userRole = roleRepository.findByRoleName("CUSTOMER")
                .orElseGet(() -> {
                    Role role = new Role();
                    role.setRoleName("CUSTOMER");
                    return roleRepository.save(role);
                });
        user.setRole(userRole);
        userRepository.save(user);
        return ResponseEntity.ok("User registered successfully");
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> authenticateUser(@Valid @RequestBody LoginDTO loginDTO) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginDTO.getUsername(),
                        loginDTO.getPassword()
                )
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = tokenProvider.generateToken(authentication);
        return ResponseEntity.ok(new AuthResponseDTO(jwt));
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(@Valid @RequestBody ChangePasswordRequestDTO dto) {
        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy người dùng hiện tại"));

        if (!passwordEncoder.matches(dto.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Mật khẩu hiện tại không chính xác!");
        }

        if (passwordEncoder.matches(dto.getNewPassword(), user.getPassword())) {
            throw new BadRequestException("Mật khẩu mới không được trùng với mật khẩu hiện tại!");
        }

        user.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Đổi mật khẩu thành công!");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/forgot-password")
    @Transactional
    public ResponseEntity<Map<String, Object>> forgotPassword(@Valid @RequestBody ForgotPasswordRequestDTO dto) {
        String email = dto.getEmail().trim();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Không tìm thấy tài khoản nào đăng ký với email này!"));

        // Vô hiệu hóa các mã OTP cũ chưa sử dụng của user
        passwordResetTokenRepository.invalidateAllActiveTokensForUser(user);

        String otp = String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUser(user);
        resetToken.setOtp(otp);
        resetToken.setExpiryDate(LocalDateTime.now().plusMinutes(15));
        resetToken.setUsed(false);
        passwordResetTokenRepository.save(resetToken);

        logger.info("[PASSWORD RESET OTP] Email: {} | Username: {} | OTP: {} (Hết hạn sau 15 phút)",
                email, user.getUsername(), otp);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Mã OTP khôi phục mật khẩu đã được tạo (hiệu lực 15 phút).");
        // Trả về devOtp để hỗ trợ kiểm thử khi chưa cấu hình SMTP server
        response.put("devOtp", otp);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    @Transactional
    public ResponseEntity<Map<String, Object>> resetPassword(@Valid @RequestBody ResetPasswordRequestDTO dto) {
        String email = dto.getEmail().trim();
        String otp = dto.getOtp().trim();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Email không tồn tại trong hệ thống!"));

        PasswordResetToken resetToken = passwordResetTokenRepository
                .findTopByUserAndOtpAndUsedFalseOrderByCreatedAtDesc(user, otp)
                .orElseThrow(() -> new BadRequestException("Mã OTP không chính xác hoặc đã được sử dụng!"));

        if (resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Mã OTP đã hết hạn! Vui lòng yêu cầu gửi lại mã mới.");
        }

        user.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới.");
        return ResponseEntity.ok(response);
    }
}
