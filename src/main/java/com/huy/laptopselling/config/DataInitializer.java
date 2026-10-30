package com.huy.laptopselling.config;

import com.huy.laptopselling.entity.*;
import com.huy.laptopselling.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private BrandRepository brandRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductSpecRepository productSpecRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private com.huy.laptopselling.service.AdminReportService adminReportService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // 1. Seed Roles
        Role adminRole = roleRepository.findByRoleName("ROLE_ADMIN").orElseGet(() -> {
            Role r = new Role();
            r.setRoleName("ROLE_ADMIN");
            return roleRepository.save(r);
        });

        Role customerRole = roleRepository.findByRoleName("ROLE_CUSTOMER").orElseGet(() -> {
            Role r = new Role();
            r.setRoleName("ROLE_CUSTOMER");
            return roleRepository.save(r);
        });

        // 2. Seed Admin User if not exists
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setFullName("Quản Trị Viên");
            admin.setEmail("admin@laptopselling.com");
            admin.setPhone("0900000000");
            admin.setAddress("Hà Nội, Việt Nam");
            admin.setRole(adminRole);
            userRepository.save(admin);
        }

        // Seed Sample Customer if not exists
        if (!userRepository.existsByUsername("customer")) {
            User customer = new User();
            customer.setUsername("customer");
            customer.setPassword(passwordEncoder.encode("customer123"));
            customer.setFullName("Nguyễn Văn A");
            customer.setEmail("customer@example.com");
            customer.setPhone("0912345678");
            customer.setAddress("Số 123 đường Giải Phóng, Hà Nội");
            customer.setRole(customerRole);
            userRepository.save(customer);
        }

        // 3. Seed Categories if empty
        if (categoryRepository.count() == 0) {
            createCategory("Laptop Gaming", "Các dòng laptop cấu hình cao chuyên chơi game");
            createCategory("Laptop Văn Phòng", "Laptop mỏng nhẹ, pin trâu cho học tập và công việc");
            createCategory("Laptop Đồ Họa", "Laptop màn hình chuẩn màu, cấu hình mạnh cho thiết kế");
            createCategory("MacBook", "Các dòng máy tính xách tay cao cấp từ Apple");
        }

        // 4. Seed Brands if empty
        if (brandRepository.count() == 0) {
            createBrand("Apple");
            createBrand("Dell");
            createBrand("Asus");
            createBrand("Lenovo");
            createBrand("HP");
        }

        // 5. Seed Products if empty
        if (productRepository.count() == 0) {
            Category catGaming = categoryRepository.findAll().stream().filter(c -> c.getName().equals("Laptop Gaming")).findFirst().orElse(null);
            Category catVanPhong = categoryRepository.findAll().stream().filter(c -> c.getName().equals("Laptop Văn Phòng")).findFirst().orElse(null);
            Category catMacbook = categoryRepository.findAll().stream().filter(c -> c.getName().equals("MacBook")).findFirst().orElse(null);

            Brand brandApple = brandRepository.findAll().stream().filter(b -> b.getName().equals("Apple")).findFirst().orElse(null);
            Brand brandDell = brandRepository.findAll().stream().filter(b -> b.getName().equals("Dell")).findFirst().orElse(null);
            Brand brandAsus = brandRepository.findAll().stream().filter(b -> b.getName().equals("Asus")).findFirst().orElse(null);
            Brand brandLenovo = brandRepository.findAll().stream().filter(b -> b.getName().equals("Lenovo")).findFirst().orElse(null);
            Brand brandHP = brandRepository.findAll().stream().filter(b -> b.getName().equals("HP")).findFirst().orElse(null);

            // Product 1: MacBook Pro 14 M3
            createProductWithSpec(
                "MacBook Pro 14 inch M3 (8-core CPU / 10-core GPU / 8GB / 512GB)",
                "MacBook Pro 14 M3 với màn hình Liquid Retina XDR rực rỡ, chip M3 mạnh mẽ cho khả năng xử lý mượt mà mọi tác vụ đồ họa và lập trình.",
                "ACTIVE",
                "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80",
                39990000.0,
                15,
                catMacbook,
                brandApple,
                "Apple M3 8-core", 8, 512, "Apple M3 10-core GPU", "14.2", 1.55, "70 Wh", "macOS Sonoma"
            );

            // Product 2: Dell XPS 15 9530
            createProductWithSpec(
                "Dell XPS 15 9530 i7-13700H / 16GB / 512GB / RTX 4050",
                "Laptop cao cấp mỏng nhẹ Dell XPS 15 với màn hình OLED sắc nét, vỏ nhôm nguyên khối bền bỉ cùng cấu hình Intel Gen 13 cực mạnh.",
                "ACTIVE",
                "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&q=80",
                45500000.0,
                10,
                catVanPhong,
                brandDell,
                "Intel Core i7-13700H", 16, 512, "NVIDIA GeForce RTX 4050 6GB", "15.6", 1.86, "86 Wh", "Windows 11 Home"
            );

            // Product 3: Asus ROG Strix G16
            createProductWithSpec(
                "Asus ROG Strix G16 i7-13650HX / 16GB / 512GB / RTX 4060",
                "Laptop Gaming đỉnh cao Asus ROG Strix G16 trang bị màn hình 165Hz siêu mượt, tản nhiệt ROG Intelligent Cooling mát mẻ.",
                "ACTIVE",
                "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&q=80",
                34990000.0,
                20,
                catGaming,
                brandAsus,
                "Intel Core i7-13650HX", 16, 512, "NVIDIA GeForce RTX 4060 8GB", "16.0", 2.50, "90 Wh", "Windows 11 Home"
            );

            // Product 4: Lenovo ThinkPad X1 Carbon Gen 11
            createProductWithSpec(
                "Lenovo ThinkPad X1 Carbon Gen 11 i7-1355U / 16GB / 512GB",
                "Huyền thoại laptop doanh nhân ThinkPad X1 Carbon mỏng nhẹ sợi carbon, bàn phím gõ sướng nhất thế giới cùng độ bền chuẩn quân đội.",
                "ACTIVE",
                "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&q=80",
                42000000.0,
                8,
                catVanPhong,
                brandLenovo,
                "Intel Core i7-1355U", 16, 512, "Intel Iris Xe Graphics", "14.0", 1.12, "57 Wh", "Windows 11 Pro"
            );

            // Product 5: HP Victus 16
            createProductWithSpec(
                "HP Victus 16 i5-13500H / 16GB / 512GB / RTX 4050",
                "Laptop Gaming tầm trung HP Victus 16 sở hữu thiết kế tinh tế lịch lãm nhưng mang sức mạnh chiến mượt mọi tựa game AAA hiện nay.",
                "ACTIVE",
                "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500&q=80",
                22490000.0,
                25,
                catGaming,
                brandHP,
                "Intel Core i5-13500H", 16, 512, "NVIDIA GeForce RTX 4050 6GB", "16.1", 2.30, "70 Wh", "Windows 11 Home"
            );

            // Product 6: Asus TUF Gaming F15
            createProductWithSpec(
                "Asus TUF Gaming F15 i5-12500H / 8GB / 512GB / RTX 3050",
                "Laptop chơi game quốc dân Asus TUF F15 độ bền chuẩn quân đội MIL-STD-810H, mức giá cực kỳ hấp dẫn cho sinh viên.",
                "ACTIVE",
                "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=500&q=80",
                18990000.0,
                30,
                catGaming,
                brandAsus,
                "Intel Core i5-12500H", 8, 512, "NVIDIA GeForce RTX 3050 4GB", "15.6", 2.20, "56 Wh", "Windows 11 Home"
            );
        }

        // 6. Seed Sample Orders if less than 10 orders
        if (orderRepository.count() < 10) {
            adminReportService.seedSampleOrders();
        }

        // 7. Seed Sample Reviews if empty
        if (reviewRepository.count() == 0) {
            seedSampleReviews();
        }
    }

    private void seedSampleReviews() {
        var products = productRepository.findAll();
        if (products.isEmpty()) return;

        User customer = userRepository.findByUsername("customer").orElse(null);
        if (customer == null) return;

        createReview(customer, products.get(0), 5.0f, "Máy dùng cực kỳ mượt mà, màn hình đẹp xuất sắc, pin trâu đúng như mô tả!");
        createReview(customer, products.get(0), 4.0f, "Hiệu năng tốt, giao hàng nhanh, chỉ có giá hơi cao một chút nhưng xứng đáng.");
        if (products.size() > 1) {
            createReview(customer, products.get(1), 5.0f, "Laptop thiết kế sang trọng, bàn phím gõ rất sướng tay.");
            createReview(customer, products.get(1), 3.0f, "Dùng bình thường thì mát nhưng khi render video quạt hơi ồn.");
        }
        if (products.size() > 2) {
            createReview(customer, products.get(2), 5.0f, "Chơi game AAA max setting cực kỳ phê! Đáng từng đồng bỏ ra.");
            createReview(customer, products.get(2), 1.0f, "Spam: Quảng cáo link bán đồ linh tinh không liên quan.");
        }
    }

    private void createReview(User user, Product product, float rating, String comment) {
        Review r = new Review();
        r.setUser(user);
        r.setProduct(product);
        r.setRating(rating);
        r.setComment(comment);
        r.setCreatedAt(java.time.LocalDateTime.now().minusDays((long) (Math.random() * 8)));
        reviewRepository.save(r);
    }

    private void createCategory(String name, String desc) {
        Category c = new Category();
        c.setName(name);
        c.setDescription(desc);
        categoryRepository.save(c);
    }

    private void createBrand(String name) {
        Brand b = new Brand();
        b.setName(name);
        brandRepository.save(b);
    }

    private void createProductWithSpec(
            String name, String desc, String status, String thumb, Double price, Integer stock,
            Category cat, Brand brand,
            String cpu, Integer ram, Integer ssd, String gpu, String screenSize, Double weight, String battery, String os
    ) {
        Product p = new Product();
        p.setName(name);
        p.setDescription(desc);
        p.setStatus(status);
        p.setThumbnailUrl(thumb);
        p.setBasePrice(price);
        p.setStockQuantity(stock);
        p.setCategory(cat);
        p.setBrand(brand);
        p = productRepository.save(p);

        ProductSpec spec = new ProductSpec();
        spec.setCpu(cpu);
        spec.setRam(ram);
        spec.setSsd(ssd);
        spec.setGpu(gpu);
        spec.setScreenSize(screenSize);
        spec.setWeight(weight);
        spec.setBattery(battery);
        spec.setProduct(p);
        productSpecRepository.save(spec);
    }
}
