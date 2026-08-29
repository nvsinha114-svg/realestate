package com.navneet.realestate.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@Service
public class BrevoEmailService {

    private static final Logger logger = LoggerFactory.getLogger(BrevoEmailService.class);

    private final String apiKey;
    private final String senderEmail;
    private final RestClient restClient;

    public BrevoEmailService(
            @Value("${brevo.api-key:${BREVO_API_KEY:}}") String apiKey,
            @Value("${brevo.mail-from:${MAIL_FROM:noreply@realestate.com}}") String senderEmail) {
        this.apiKey = apiKey;
        this.senderEmail = senderEmail;
        this.restClient = RestClient.builder().build();
    }

    public void sendOtpEmail(String recipientEmail, String otp, String purpose) {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            logger.warn("BREVO_API_KEY is not configured. Email to {} was skipped in dry-run mode.", recipientEmail);
            return;
        }

        String subject = "LOGIN".equalsIgnoreCase(purpose) 
                ? "Verification Code for Sign In" 
                : "Verification Code for Account Registration";

        String htmlContent = "<html>"
                + "<body style='font-family: Arial, sans-serif; background-color: #f4f6f9; padding: 20px;'>"
                + "<div style='max-width: 500px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);'>"
                + "<h2 style='color: #1e293b; margin-top: 0;'>Real Estate Verification Code</h2>"
                + "<p style='color: #475569; font-size: 15px;'>Use the code below to complete your " + (purpose != null ? purpose.toLowerCase() : "verification") + ":</p>"
                + "<div style='text-align: center; margin: 25px 0;'>"
                + "<span style='font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #2563eb; background: #eff6ff; padding: 12px 24px; border-radius: 8px; display: inline-block;'>" + otp + "</span>"
                + "</div>"
                + "<p style='color: #64748b; font-size: 13px;'>This OTP code will expire in <strong>5 minutes</strong>. If you did not request this code, please ignore this email.</p>"
                + "<hr style='border: none; border-top: 1px solid #e2e8f0; margin-top: 25px;' />"
                + "<p style='color: #94a3b8; font-size: 11px; text-align: center; margin-bottom: 0;'>Real Estate Marketplace Authentication Service</p>"
                + "</div>"
                + "</body>"
                + "</html>";

        Map<String, Object> payload = new HashMap<>();
        payload.put("sender", Map.of("name", "Real Estate Marketplace", "email", senderEmail));
        payload.put("to", Collections.singletonList(Map.of("email", recipientEmail)));
        payload.put("subject", subject);
        payload.put("htmlContent", htmlContent);

        try {
            restClient.post()
                    .uri("https://api.brevo.com/v3/smtp/email")
                    .header("api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .toBodilessEntity();

            logger.info("Successfully sent OTP email for purpose {} to recipient {}", purpose, recipientEmail);
        } catch (Exception e) {
            logger.error("Failed to send OTP email via Brevo to {}: {}", recipientEmail, e.getMessage());
            throw new RuntimeException("Failed to send email verification code. Please try again later.", e);
        }
    }
}
