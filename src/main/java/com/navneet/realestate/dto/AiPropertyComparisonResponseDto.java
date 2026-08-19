package com.navneet.realestate.dto;

import java.util.List;
import java.util.Map;

public class AiPropertyComparisonResponseDto {
    private String comparisonSummary;
    private Map<String, Map<String, String>> metricComparisonTable;
    private Long bestValuePropertyId;
    private String recommendationReason;

    public AiPropertyComparisonResponseDto() {}

    public AiPropertyComparisonResponseDto(String comparisonSummary, Map<String, Map<String, String>> metricComparisonTable, Long bestValuePropertyId, String recommendationReason) {
        this.comparisonSummary = comparisonSummary;
        this.metricComparisonTable = metricComparisonTable;
        this.bestValuePropertyId = bestValuePropertyId;
        this.recommendationReason = recommendationReason;
    }

    public String getComparisonSummary() { return comparisonSummary; }
    public void setComparisonSummary(String comparisonSummary) { this.comparisonSummary = comparisonSummary; }
    public Map<String, Map<String, String>> getMetricComparisonTable() { return metricComparisonTable; }
    public void setMetricComparisonTable(Map<String, Map<String, String>> metricComparisonTable) { this.metricComparisonTable = metricComparisonTable; }
    public Long getBestValuePropertyId() { return bestValuePropertyId; }
    public void setBestValuePropertyId(Long bestValuePropertyId) { this.bestValuePropertyId = bestValuePropertyId; }
    public String getRecommendationReason() { return recommendationReason; }
    public void setRecommendationReason(String recommendationReason) { this.recommendationReason = recommendationReason; }
}
