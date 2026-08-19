package com.navneet.realestate.dto;

import java.util.List;

public class AiPropertyComparisonRequestDto {
    private List<Long> listingIds;

    public List<Long> getListingIds() { return listingIds; }
    public void setListingIds(List<Long> listingIds) { this.listingIds = listingIds; }
}
