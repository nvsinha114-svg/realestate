package com.navneet.realestate.dto;

public class AiDocumentAnalysisRequestDto {
    private String documentText;
    private String documentType;

    public String getDocumentText() { return documentText; }
    public void setDocumentText(String documentText) { this.documentText = documentText; }
    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }
}
