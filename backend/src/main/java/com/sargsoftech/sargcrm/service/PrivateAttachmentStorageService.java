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
public class PrivateAttachmentStorageService {

    private static final long MAX_SIZE = 5 * 1024 * 1024;
    private static final Map<String, String> TYPES = Map.ofEntries(
            Map.entry(".pdf", "application/pdf"),
            Map.entry(".png", "image/png"),
            Map.entry(".jpg", "image/jpeg"),
            Map.entry(".jpeg", "image/jpeg"),
            Map.entry(".doc", "application/msword"),
            Map.entry(".xls", "application/vnd.ms-excel"),
            Map.entry(".ppt", "application/vnd.ms-powerpoint"),
            Map.entry(".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
            Map.entry(".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
            Map.entry(".pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation")
    );

    private final Path root;

    public PrivateAttachmentStorageService(@Value("${app.upload-dir}") String uploadDirectory) {
        root = Path.of(uploadDirectory).toAbsolutePath().normalize();
    }

    public StoredFile store(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() > MAX_SIZE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Attachment must be non-empty and no larger than 5 MB");
        }
        String original = safeFilename(file.getOriginalFilename());
        String extension = extension(original);
        String contentType = TYPES.get(extension);
        if (contentType == null || file.getContentType() == null
                || !contentType.equalsIgnoreCase(file.getContentType())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Attachment type is not supported");
        }
        try {
            byte[] bytes = file.getBytes();
            if (!hasSignature(extension, bytes)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Attachment content does not match its file type");
            }
            Files.createDirectories(root);
            String storedName = UUID.randomUUID() + extension;
            Path target = root.resolve(storedName).normalize();
            if (!target.startsWith(root)) throw new IllegalStateException("Generated attachment path is invalid");
            Files.write(target, bytes, StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE);
            return new StoredFile(storedName, original, contentType, bytes.length);
        } catch (IOException exception) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Attachment could not be stored");
        }
    }

    public byte[] read(String storedName) {
        try {
            return Files.readAllBytes(resolve(storedName));
        } catch (IOException exception) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Attachment file is unavailable");
        }
    }

    public void delete(String storedName) throws IOException {
        Files.deleteIfExists(resolve(storedName));
    }

    private Path resolve(String storedName) {
        Path target = root.resolve(storedName).normalize();
        if (!target.startsWith(root) || !target.getFileName().toString().equals(storedName)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid stored attachment reference");
        }
        return target;
    }

    private String safeFilename(String filename) {
        String candidate = filename == null ? "" : filename.replace('\\', '/');
        candidate = candidate.substring(candidate.lastIndexOf('/') + 1)
                .replaceAll("[\\p{Cntrl}]", "").trim();
        if (candidate.isBlank() || candidate.length() > 255) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Attachment filename is invalid");
        }
        return candidate;
    }

    private String extension(String filename) {
        int dot = filename.lastIndexOf('.');
        return dot < 0 ? "" : filename.substring(dot).toLowerCase(Locale.ROOT);
    }

    private boolean hasSignature(String extension, byte[] bytes) {
        if (extension.equals(".pdf")) {
            return bytes.length >= 5 && bytes[0] == '%' && bytes[1] == 'P'
                    && bytes[2] == 'D' && bytes[3] == 'F' && bytes[4] == '-';
        }
        if (extension.equals(".png")) {
            byte[] signature = {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10};
            if (bytes.length < signature.length) return false;
            for (int i = 0; i < signature.length; i++) if (bytes[i] != signature[i]) return false;
            return true;
        }
        if (extension.equals(".jpg") || extension.equals(".jpeg")) {
            return bytes.length >= 3 && bytes[0] == (byte) 0xff
                    && bytes[1] == (byte) 0xd8 && bytes[2] == (byte) 0xff;
        }
        if (extension.endsWith("x")) {
            return bytes.length >= 4 && bytes[0] == 'P' && bytes[1] == 'K' && bytes[2] == 3 && bytes[3] == 4;
        }
        return bytes.length >= 8 && (bytes[0] & 0xff) == 0xd0 && (bytes[1] & 0xff) == 0xcf
                && (bytes[2] & 0xff) == 0x11 && (bytes[3] & 0xff) == 0xe0
                && (bytes[4] & 0xff) == 0xa1 && (bytes[5] & 0xff) == 0xb1
                && (bytes[6] & 0xff) == 0x1a && (bytes[7] & 0xff) == 0xe1;
    }

    public record StoredFile(String storedName, String originalName, String contentType, long size) {
    }
}
