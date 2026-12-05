package com.huy.laptopselling.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter() {
        return new JwtAuthenticationFilter();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(); // Mã hóa mật khẩu theo chuẩn BCrypt
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable()) // Tắt CSRF do dùng Stateless REST API
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/", "/index.html", "/assets/**", "/pages/**", "/admin/**", "/css/**", "/js/**", "/uploads/**", "/upload/**", "/favicon.ico", "/*.html", "/**/*.html", "/**/*.css", "/**/*.js").permitAll()
                        // 1. Đổi mật khẩu yêu cầu phải đăng nhập
                        .requestMatchers("/api/auth/change-password").authenticated()
                        // Cho phép truy cập tự do tới các API Đăng ký / Đăng nhập
                        .requestMatchers("/api/auth/**").permitAll()

                        // 2. Cho phép xem danh sách sản phẩm, danh mục, thương hiệu tự do (GET Request)
                        .requestMatchers(HttpMethod.GET, "/api/products/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/categories/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/brands/**").permitAll()

                        // 3. Khách hàng đã đăng nhập mới được Checkout đặt hàng, xem và hủy đơn hàng
                        .requestMatchers("/api/orders/checkout", "/api/orders/my-orders", "/api/orders/{id}", "/api/orders/*/cancel").hasAnyRole("CUSTOMER", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/orders/*/status").hasRole("ADMIN")

                        // 4. API Upload & Xóa ảnh
                        .requestMatchers(HttpMethod.POST, "/api/files/**").hasAnyRole("CUSTOMER", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/files/**").hasRole("ADMIN")

                        // 5. Các thao tác thêm, sửa, xóa Sản phẩm/Danh mục/Hãng chỉ dành cho ADMIN
                        .requestMatchers(HttpMethod.POST, "/api/products/**", "/api/categories/**", "/api/brands/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/products/**", "/api/categories/**", "/api/brands/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/products/**", "/api/categories/**", "/api/brands/**").hasRole("ADMIN")

                        .requestMatchers(HttpMethod.GET, "/api/reviews/product/**").permitAll() //Xem review tu do
                        .requestMatchers(HttpMethod.POST, "/api/reviews/**").hasAnyRole("CUSTOMER", "ADMIN") //Can dang nhap de rv
                        .requestMatchers(HttpMethod.PUT, "/api/reviews/**").hasAnyRole("CUSTOMER", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/reviews/**").hasAnyRole("CUSTOMER", "ADMIN")

                        .requestMatchers("/api/payment/vnpay-return").permitAll()
                        .requestMatchers("/api/payment/create-vnpay-url/**").hasAnyRole("CUSTOMER", "ADMIN")

                        .requestMatchers("/api/orders/admin", "/api/orders/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/users/me").hasAnyRole("CUSTOMER", "ADMIN")
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        // Tất cả các request còn lại phải xác thực
                        .anyRequest().authenticated()
                );

        // Thêm JwtAuthenticationFilter vào trước UsernamePasswordAuthenticationFilter
        http.addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}