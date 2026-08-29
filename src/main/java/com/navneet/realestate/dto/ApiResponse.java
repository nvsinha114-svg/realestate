package com.navneet.realestate.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.navneet.realestate.model.Listing;
import com.navneet.realestate.model.User;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse {

    private final boolean success;
    private final User user;
    private final List<Listing> listings;
    private final String message;
    private final Boolean otpRequired;
    private final String purpose;

    public ApiResponse(boolean success, User user, List<Listing> listings, String message) {
        this(success, user, listings, message, null, null);
    }

    public ApiResponse(boolean success, User user, List<Listing> listings, String message, Boolean otpRequired, String purpose) {
        this.success = success;
        this.user = user;
        this.listings = listings;
        this.message = message;
        this.otpRequired = otpRequired;
        this.purpose = purpose;
    }

    public static ApiResponse otpRequired(String message, String purpose) {
        return new ApiResponse(true, null, null, message, true, purpose);
    }

    public static ApiResponse error(String message) {
        return new ApiResponse(false, null, null, message, null, null);
    }

    public static ApiResponse success(String message) {
        return new ApiResponse(true, null, null, message, null, null);
    }

    public boolean isSuccess() {
        return success;
    }

    public User getUser() {
        return user;
    }

    public List<Listing> getListings() {
        return listings;
    }

    public String getMessage() {
        return message;
    }

    public Boolean getOtpRequired() {
        return otpRequired;
    }

    public String getPurpose() {
        return purpose;
    }
}
