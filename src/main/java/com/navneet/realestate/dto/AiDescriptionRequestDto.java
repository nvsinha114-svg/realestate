package com.navneet.realestate.dto;

public class AiDescriptionRequestDto {
    private Long listingId;
    private String name;
    private String address;
    private Double price;
    private Integer bedrooms;
    private Integer bathrooms;
    private Boolean furnished;
    private Boolean parking;

    public Long getListingId() { return listingId; }
    public void setListingId(Long listingId) { this.listingId = listingId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }
    public Integer getBedrooms() { return bedrooms; }
    public void setBedrooms(Integer bedrooms) { this.bedrooms = bedrooms; }
    public Integer getBathrooms() { return bathrooms; }
    public void setBathrooms(Integer bathrooms) { this.bathrooms = bathrooms; }
    public Boolean getFurnished() { return furnished; }
    public void setFurnished(Boolean furnished) { this.furnished = furnished; }
    public Boolean getParking() { return parking; }
    public void setParking(Boolean parking) { this.parking = parking; }
}
