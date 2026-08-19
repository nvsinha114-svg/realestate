package com.navneet.realestate.dto;

import java.util.List;

public class AiChatRequestDto {
    private String message;
    private List<Long> contextListingIds;

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public List<Long> getContextListingIds() { return contextListingIds; }
    public void setContextListingIds(List<Long> contextListingIds) { this.contextListingIds = contextListingIds; }
}
