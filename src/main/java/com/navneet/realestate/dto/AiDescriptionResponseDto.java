package com.navneet.realestate.dto;

import java.util.List;

public class AiDescriptionResponseDto {
    private String generatedDescription;
    private String suggestedTitle;
    private List<String> highlightFeatures;

    public AiDescriptionResponseDto() {}

    public AiDescriptionResponseDto(String generatedDescription, String suggestedTitle, List<String> highlightFeatures) {
        this.generatedDescription = generatedDescription;
        this.suggestedTitle = suggestedTitle;
        this.highlightFeatures = highlightFeatures;
    }

    public String getGeneratedDescription() { return generatedDescription; }
    public void setGeneratedDescription(String generatedDescription) { this.generatedDescription = generatedDescription; }
    public String getSuggestedTitle() { return suggestedTitle; }
    public void setSuggestedTitle(String suggestedTitle) { this.suggestedTitle = suggestedTitle; }
    public List<String> getHighlightFeatures() { return highlightFeatures; }
    public void setHighlightFeatures(List<String> highlightFeatures) { this.highlightFeatures = highlightFeatures; }
}
