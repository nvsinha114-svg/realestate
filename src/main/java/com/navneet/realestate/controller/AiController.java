package com.navneet.realestate.controller;

import com.navneet.realestate.config.JwtTokenProvider;
import com.navneet.realestate.dto.*;
import com.navneet.realestate.service.AiService;
import io.jsonwebtoken.JwtException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    @Autowired
    private AiService aiService;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @PostMapping("/generate-description")
    public ResponseEntity<?> generateDescription(@RequestBody AiDescriptionRequestDto request,
                                                  @CookieValue(name = "access_token", required = false) String accessTokenCookie) {
        if (accessTokenCookie == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is missing");
        }
        try {
            jwtTokenProvider.validateToken(accessTokenCookie);
            AiDescriptionResponseDto response = aiService.generateDescription(request);
            return ResponseEntity.ok(response);
        } catch (JwtException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is not valid");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error generating description: " + e.getMessage());
        }
    }

    @PostMapping("/analyze-document")
    public ResponseEntity<?> analyzeDocument(@RequestBody AiDocumentAnalysisRequestDto request,
                                              @CookieValue(name = "access_token", required = false) String accessTokenCookie) {
        if (accessTokenCookie == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is missing");
        }
        try {
            jwtTokenProvider.validateToken(accessTokenCookie);
            AiDocumentAnalysisResponseDto response = aiService.analyzeDocument(request);
            return ResponseEntity.ok(response);
        } catch (JwtException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is not valid");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error analyzing document: " + e.getMessage());
        }
    }

    @PostMapping("/analyze-investment")
    public ResponseEntity<?> analyzeInvestment(@RequestBody AiInvestmentAnalysisRequestDto request,
                                                @CookieValue(name = "access_token", required = false) String accessTokenCookie) {
        if (accessTokenCookie == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is missing");
        }
        try {
            jwtTokenProvider.validateToken(accessTokenCookie);
            AiInvestmentAnalysisResponseDto response = aiService.analyzeInvestment(request);
            return ResponseEntity.ok(response);
        } catch (JwtException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is not valid");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error analyzing investment: " + e.getMessage());
        }
    }

    @PostMapping("/compare-properties")
    public ResponseEntity<?> compareProperties(@RequestBody AiPropertyComparisonRequestDto request,
                                                @CookieValue(name = "access_token", required = false) String accessTokenCookie) {
        if (accessTokenCookie == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is missing");
        }
        try {
            jwtTokenProvider.validateToken(accessTokenCookie);
            AiPropertyComparisonResponseDto response = aiService.compareProperties(request);
            return ResponseEntity.ok(response);
        } catch (JwtException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is not valid");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error comparing properties: " + e.getMessage());
        }
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody AiChatRequestDto request,
                                  @CookieValue(name = "access_token", required = false) String accessTokenCookie) {
        if (accessTokenCookie == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is missing");
        }
        try {
            jwtTokenProvider.validateToken(accessTokenCookie);
            AiChatResponseDto response = aiService.chat(request);
            return ResponseEntity.ok(response);
        } catch (JwtException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Token is not valid");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error in AI assistant: " + e.getMessage());
        }
    }
}
