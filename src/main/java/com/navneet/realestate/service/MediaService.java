package com.navneet.realestate.service;

import com.navneet.realestate.model.Media;
import com.navneet.realestate.repository.MediaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
public class MediaService {

    @Autowired
    private MediaRepository mediaRepository;

    @Value("${app.upload.dir:uploads/}")
    private String uploadDir;

    public Media uploadMedia(MultipartFile file, Long listingId) throws IOException {
        // Create directory if not exists
        File dir = new File(uploadDir);
        if (!dir.exists()) {
            dir.mkdirs();
        }

        // Get extension
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }

        // Generate unique filename
        String uniqueFilename = UUID.randomUUID().toString() + extension;
        Path targetPath = Paths.get(uploadDir).resolve(uniqueFilename);

        // Copy file content
        Files.copy(file.getInputStream(), targetPath);

        // Save metadata
        String urlPath = "/api/media/files/" + uniqueFilename;
        Media media = new Media(uniqueFilename, file.getContentType(), urlPath, listingId);
        return mediaRepository.save(media);
    }

    public Path loadMediaFile(String filename) {
        return Paths.get(uploadDir).resolve(filename);
    }

    public List<Media> getMediaForListing(Long listingId) {
        return mediaRepository.findByListingId(listingId);
    }

    public void deleteMedia(Long id) throws IOException {
        Media media = mediaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Media not found"));

        Path filePath = Paths.get(uploadDir).resolve(media.getFilename());
        Files.deleteIfExists(filePath);

        mediaRepository.delete(media);
    }
}
