package com.navneet.realestate.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "media")
public class Media {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String filename;

    @Column(name = "content_type")
    private String contentType;

    @Column(name = "file_path", nullable = false)
    private String filePath;

    @Column(name = "listing_id")
    private Long listingId;

    @Column(name = "uploaded_at", nullable = false)
    private Instant uploadedAt;

    public Media() {
        this.uploadedAt = Instant.now();
    }

    public Media(String filename, String contentType, String filePath, Long listingId) {
        this();
        this.filename = filename;
        this.contentType = contentType;
        this.filePath = filePath;
        this.listingId = listingId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFilename() { return filename; }
    public void setFilename(String filename) { this.filename = filename; }
    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }
    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }
    public Long getListingId() { return listingId; }
    public void setListingId(Long listingId) { this.listingId = listingId; }
    public Instant getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(Instant uploadedAt) { this.uploadedAt = uploadedAt; }
}
