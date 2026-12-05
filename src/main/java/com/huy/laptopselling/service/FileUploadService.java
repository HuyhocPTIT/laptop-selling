package com.huy.laptopselling.service;

import com.huy.laptopselling.dto.FileUploadResponseDTO;
import com.huy.laptopselling.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
public class FileUploadService {

    @Value("${file.upload-dir:uploads}")
    private String uploadDirName;

    private static final List<String> ALLOWED_EXTENSIONS = Arrays.asList(
            "jpg", "jpeg", "png", "webp", "gif", "svg", "bmp"
    );

    public FileUploadResponseDTO uploadImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Vui lòng chọn file để tải lên!");
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "image.png");
        
        // Kiểm tra phần mở rộng file
        String extension = "";
        int dotIndex = originalFilename.lastIndexOf('.');
        if (dotIndex > 0 && dotIndex < originalFilename.length() - 1) {
            extension = originalFilename.substring(dotIndex + 1).toLowerCase();
        }

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("Định dạng file không được hỗ trợ! Chỉ chấp nhận: " + String.join(", ", ALLOWED_EXTENSIONS));
        }

        try {
            Path uploadPath = Paths.get(uploadDirName).toAbsolutePath().normalize();
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Tạo tên file ngẫu nhiên an toàn
            String safeOriginalName = originalFilename.replaceAll("[^a-zA-Z0-9._-]", "_");
            String newFileName = UUID.randomUUID() + "_" + safeOriginalName;
            Path targetLocation = uploadPath.resolve(newFileName);

            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            String fileUrl;
            try {
                fileUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                        .path("/uploads/")
                        .path(newFileName)
                        .toUriString();
            } catch (Exception e) {
                fileUrl = "/uploads/" + newFileName;
            }

            return FileUploadResponseDTO.builder()
                    .success(true)
                    .message("Upload file thành công")
                    .fileUrl(fileUrl)
                    .build();

        } catch (IOException ex) {
            throw new BadRequestException("Không thể lưu trữ file. Lỗi: " + ex.getMessage());
        }
    }

    public boolean deleteImage(String fileUrl) {
        if (fileUrl == null || fileUrl.trim().isEmpty()) {
            throw new BadRequestException("Đường dẫn file không được để trống!");
        }

        String trimmed = fileUrl.trim();
        int idx = trimmed.lastIndexOf("/uploads/");
        String fileName = (idx >= 0) ? trimmed.substring(idx + "/uploads/".length()) : trimmed;
        if (fileName.contains("/") || fileName.contains("\\") || fileName.contains("..")) {
            throw new BadRequestException("Tên file không hợp lệ!");
        }

        try {
            Path uploadPath = Paths.get(uploadDirName).toAbsolutePath().normalize();
            Path targetLocation = uploadPath.resolve(fileName).normalize();
            if (!targetLocation.startsWith(uploadPath)) {
                throw new BadRequestException("Không có quyền truy cập đường dẫn file này!");
            }
            return Files.deleteIfExists(targetLocation);
        } catch (IOException ex) {
            throw new BadRequestException("Không thể xóa file. Lỗi: " + ex.getMessage());
        }
    }
}
