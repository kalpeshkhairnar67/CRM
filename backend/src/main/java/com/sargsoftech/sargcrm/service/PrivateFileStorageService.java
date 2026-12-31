package com.sargsoftech.sargcrm.service;

import com.sargsoftech.sargcrm.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class PrivateFileStorageService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;
    private static final Map<String, String> ALLOWED_TYPES = Map.of(
            ".pdf", "application/pdf",
            ".png", "image/png",
            ".jpg", "image/jpeg",
            ".jpeg", "image/jpeg"
    );

    private final Path root;

    public PrivateFileStorageService(@Value("${app.upload-dir}") String uploadDirectory) {
        this.root = Path.of(uploadDirectory).toAbsolutePath().normalize();
    }

    public StoredFile store(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() > MAX_FILE_SIZE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Medical certificate must be a non-empty file no larger than 5 MB");
        }
        String originalFilename = safeOriginalFilename(file.getOriginalFilename());
        String extension = extensionOf(originalFilename);
        String expectedContentType = ALLOWED_TYPES.get(extension);
        String suppliedContentType = file.getContentType();
        if (expectedContentType == null
                || suppliedContentType == null
                || !expectedContentType.equalsIgnoreCase(suppliedContentType)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Medical certificate must be a PDF, PNG, or JPEG file");
        }

        try {
            byte[] content = file.getBytes();
            if (!hasValidSignature(extension, content)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Medical certificate content does not match its file type");
            }
            Files.createDirectories(root);
            String storedFilename = UUID.randomUUID() + extension;
            Path target = root.resolve(storedFilename).normalize();
            if (!target.startsWith(root)) {
                throw new IllegalStateException("Generated upload path escaped its storage directory");
            }
            Files.write(target, content, StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE);
            return new StoredFile(storedFilename, originalFilename, expectedContentType, content.length);
        } catch (IOException exception) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Medical certificate could not be stored");
        }
    }

    public byte[] read(String storedFilename) {
        try {
            return Files.readAllBytes(resolve(storedFilename));
        } catch (IOException exception) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Medical certificate file is unavailable");
        }
    }

    public void delete(String storedFilename) throws IOException {
        Files.deleteIfExists(resolve(storedFilename));
    }

    private Path resolve(String storedFilename) {
        Path target = root.resolve(storedFilename).normalize();
        if (!target.startsWith(root) || !target.getFileName().toString().equals(storedFilename)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid stored file reference");
        }
        return target;
    }

    private String safeOriginalFilename(String filename) {
        String candidate = filename == null ? "" : filename.replace('\\', '/');
        candidate = candidate.substring(candidate.lastIndexOf('/') + 1)
                .replaceAll("[\\p{Cntrl}]", "")
                .trim();
        if (candidate.isBlank() || candidate.length() > 255) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Medical certificate filename is invalid");
        }
        return candidate;
    }

    private String extensionOf(String filename) {
        int dot = filename.lastIndexOf('.');
        return dot < 0 ? "" : filename.substring(dot).toLowerCase(Locale.ROOT);
    }

    private boolean hasValidSignature(String extension, byte[] content) {
        if (extension.equals(".pdf")) {
            return content.length >= 5
                    && content[0] == '%'
                    && content[1] == 'P'
                    && content[2] == 'D'
                    && content[3] == 'F'
                    && content[4] == '-';
        }
        if (extension.equals(".png")) {
            byte[] signature = {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10};
            if (content.length < signature.length) return false;
            for (int index = 0; index < signature.length; index++) {
                if (content[index] != signature[index]) return false;
            }
            return true;
        }
        return extension.equals(".jpg") || extension.equals(".jpeg")
                ? content.length >= 3
                && content[0] == (byte) 0xff
                && content[1] == (byte) 0xd8
                && content[2] == (byte) 0xff
                : false;
    }

    public record StoredFile(String storedFilename, String originalFilename, String contentType, long fileSize) {
    }
}
