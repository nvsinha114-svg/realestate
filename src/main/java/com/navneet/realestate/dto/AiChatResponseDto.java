package com.navneet.realestate.dto;

import java.util.List;

public class AiChatResponseDto {
    private String response;
    private List<String> suggestedActions;

    public AiChatResponseDto() {}

    public AiChatResponseDto(String response, List<String> suggestedActions) {
        this.response = response;
        this.suggestedActions = suggestedActions;
    }

    public String getResponse() { return response; }
    public void setResponse(String response) { this.response = response; }
    public List<String> getSuggestedActions() { return suggestedActions; }
    public void setSuggestedActions(List<String> suggestedActions) { this.suggestedActions = suggestedActions; }
}
