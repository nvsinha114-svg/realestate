package com.navneet.realestate.dto;

import java.util.List;

public class AiInvestmentAnalysisResponseDto {
    private Double price;
    private Double estimatedMonthlyRent;
    private Double rentalYield; // percentage
    private Double pricePerSqFt;
    private Double estimatedRoi; // percentage
    private String investmentRating;
    private String marketAnalysis;
    private List<String> pros;
    private List<String> cons;
    private String disclaimer = "AI-Assisted Investment Analysis — Not Financial Advice";

    public AiInvestmentAnalysisResponseDto() {}

    public AiInvestmentAnalysisResponseDto(Double price, Double estimatedMonthlyRent, Double rentalYield, Double pricePerSqFt, Double estimatedRoi, String investmentRating, String marketAnalysis, List<String> pros, List<String> cons) {
        this.price = price;
        this.estimatedMonthlyRent = estimatedMonthlyRent;
        this.rentalYield = rentalYield;
        this.pricePerSqFt = pricePerSqFt;
        this.estimatedRoi = estimatedRoi;
        this.investmentRating = investmentRating;
        this.marketAnalysis = marketAnalysis;
        this.pros = pros;
        this.cons = cons;
    }

    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }
    public Double getEstimatedMonthlyRent() { return estimatedMonthlyRent; }
    public void setEstimatedMonthlyRent(Double estimatedMonthlyRent) { this.estimatedMonthlyRent = estimatedMonthlyRent; }
    public Double getRentalYield() { return rentalYield; }
    public void setRentalYield(Double rentalYield) { this.rentalYield = rentalYield; }
    public Double getPricePerSqFt() { return pricePerSqFt; }
    public void setPricePerSqFt(Double pricePerSqFt) { this.pricePerSqFt = pricePerSqFt; }
    public Double getEstimatedRoi() { return estimatedRoi; }
    public void setEstimatedRoi(Double estimatedRoi) { this.estimatedRoi = estimatedRoi; }
    public String getInvestmentRating() { return investmentRating; }
    public void setInvestmentRating(String investmentRating) { this.investmentRating = investmentRating; }
    public String getMarketAnalysis() { return marketAnalysis; }
    public void setMarketAnalysis(String marketAnalysis) { this.marketAnalysis = marketAnalysis; }
    public List<String> getPros() { return pros; }
    public void setPros(List<String> pros) { this.pros = pros; }
    public List<String> getCons() { return cons; }
    public void setCons(List<String> cons) { this.cons = cons; }
    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
}
