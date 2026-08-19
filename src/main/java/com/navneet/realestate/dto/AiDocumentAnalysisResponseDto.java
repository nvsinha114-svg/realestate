package com.navneet.realestate.dto;

import java.util.List;

public class AiDocumentAnalysisResponseDto {
    private String analysisSummary;
    private List<String> keyFindings;
    private List<String> potentialRisks;
    private List<String> verificationRequired;
    private String disclaimer = "AI-assisted analysis — Final verification by Admin/Registrar.";

    public AiDocumentAnalysisResponseDto() {}

    public AiDocumentAnalysisResponseDto(String analysisSummary, List<String> keyFindings, List<String> potentialRisks, List<String> verificationRequired) {
        this.analysisSummary = analysisSummary;
        this.keyFindings = keyFindings;
        this.potentialRisks = potentialRisks;
        this.verificationRequired = verificationRequired;
    }

    public String getAnalysisSummary() { return analysisSummary; }
    public void setAnalysisSummary(String analysisSummary) { this.analysisSummary = analysisSummary; }
    public List<String> getKeyFindings() { return keyFindings; }
    public void setKeyFindings(List<String> keyFindings) { this.keyFindings = keyFindings; }
    public List<String> getPotentialRisks() { return potentialRisks; }
    public void setPotentialRisks(List<String> potentialRisks) { this.potentialRisks = potentialRisks; }
    public List<String> getVerificationRequired() { return verificationRequired; }
    public void setVerificationRequired(List<String> verificationRequired) { this.verificationRequired = verificationRequired; }
    public String getDisclaimer() { return disclaimer; }
    public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
}
