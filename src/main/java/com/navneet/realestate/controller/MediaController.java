package com.navneet.realestate.controller;

import com.navneet.realestate.config.JwtTokenProvider;
import com.navneet.realestate.model.Media;
import com.navneet.realestate.service.MediaService;
import io.jsonwebtoken.JwtException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

@RestController
@RequestMapping("/api/media")
public class MediaController {

    @Autowired
    private MediaService mediaService;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadMedia(@RequestParam("file") MultipartFile file,
                                         @RequestParam(value = "listingId", required = false) Long listingId,
                                         @CookieValue(name = "access_token", required = false) String accessTokenCookie) {
        if (accessTokenCookie == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is missing");
        }
        try {
            jwtTokenProvider.validateToken(accessTokenCookie);
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("File is empty");
            }
            // Limit to 10MB
            if (file.getSize() > 10 * 1024 * 1024) {
                return ResponseEntity.badRequest().body("File size exceeds 10MB limit");
            }
            // Validate content type
            String contentType = file.getContentType();
            if (contentType == null || !(contentType.startsWith("image/") || contentType.equals("application/pdf"))) {
                return ResponseEntity.badRequest().body("Unsupported file type. Only images and PDFs are allowed.");
            }

            Media media = mediaService.uploadMedia(file, listingId);
            return ResponseEntity.ok(media);
        } catch (JwtException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is not valid");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error uploading file: " + e.getMessage());
        }
    }

    @GetMapping("/files/{filename:.+}")
    public ResponseEntity<Resource> serveFile(@PathVariable String filename) {
        try {
            Path file = mediaService.loadMediaFile(filename);
            Resource resource = new UrlResource(file.toUri());

            if (resource.exists() || resource.isReadable()) {
                String contentType = Files.probeContentType(file);
                if (contentType == null) {
                    contentType = "application/octet-stream";
                }
                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(contentType))
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/listing/{listingId}")
    public ResponseEntity<List<Media>> getMediaForListing(@PathVariable Long listingId) {
        try {
            List<Media> mediaList = mediaService.getMediaForListing(listingId);
            return ResponseEntity.ok(mediaList);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteMedia(@PathVariable Long id,
                                         @CookieValue(name = "access_token", required = false) String accessTokenCookie) {
        if (accessTokenCookie == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is missing");
        }
        try {
            jwtTokenProvider.validateToken(accessTokenCookie);
            mediaService.deleteMedia(id);
            return ResponseEntity.ok("Media deleted successfully");
        } catch (JwtException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is not valid");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error deleting media: " + e.getMessage());
        }
    }
}
