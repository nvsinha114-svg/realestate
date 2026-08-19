package com.navneet.realestate.dto;

public class AiInvestmentAnalysisRequestDto {
    private Long listingId;
    private Double estimatedMonthlyRent;
    private Double squareFootage;
    private Double annualOperatingExpenses;

    public Long getListingId() { return listingId; }
    public void setListingId(Long listingId) { this.listingId = listingId; }
    public Double getEstimatedMonthlyRent() { return estimatedMonthlyRent; }
    public void setEstimatedMonthlyRent(Double estimatedMonthlyRent) { this.estimatedMonthlyRent = estimatedMonthlyRent; }
    public Double getSquareFootage() { return squareFootage; }
    public void setSquareFootage(Double squareFootage) { this.squareFootage = squareFootage; }
    public Double getAnnualOperatingExpenses() { return annualOperatingExpenses; }
    public void setAnnualOperatingExpenses(Double annualOperatingExpenses) { this.annualOperatingExpenses = annualOperatingExpenses; }
}
