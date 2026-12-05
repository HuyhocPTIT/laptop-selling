package com.huy.laptopselling.controller;

import com.huy.laptopselling.dto.FileUploadResponseDTO;
import com.huy.laptopselling.service.FileUploadService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/files")
public class FileUploadController {

    @Autowired
    private FileUploadService fileUploadService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<FileUploadResponseDTO> uploadFile(@RequestParam("file") MultipartFile file) {
        FileUploadResponseDTO response = fileUploadService.uploadImage(file);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping
    public ResponseEntity<Map<String, Object>> deleteFile(@RequestParam("fileUrl") String fileUrl) {
        boolean deleted = fileUploadService.deleteImage(fileUrl);
        return ResponseEntity.ok(Map.of(
                "success", deleted,
                "message", deleted ? "Đã xóa file ảnh thành công" : "File ảnh không tồn tại trên hệ thống"
        ));
    }
}
