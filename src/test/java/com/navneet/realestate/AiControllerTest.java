package com.navneet.realestate;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.navneet.realestate.config.JwtTokenProvider;
import com.navneet.realestate.controller.AiController;
import com.navneet.realestate.dto.*;
import com.navneet.realestate.service.AiService;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = AiController.class, excludeAutoConfiguration = {
    SecurityAutoConfiguration.class,
    UserDetailsServiceAutoConfiguration.class
})
class AiControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AiService aiService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testEndpointsWithoutCookie() throws Exception {
        AiDescriptionRequestDto request = new AiDescriptionRequestDto();
        request.setName("Test");

        mockMvc.perform(post("/api/ai/generate-description")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden())
                .andExpect(content().string("Token is missing"));
    }

    @Test
    void testEndpointsWithInvalidToken() throws Exception {
        AiDescriptionRequestDto request = new AiDescriptionRequestDto();
        request.setName("Test");

        when(jwtTokenProvider.validateToken("invalid-token")).thenThrow(new JwtException("Invalid token"));

        mockMvc.perform(post("/api/ai/generate-description")
                .cookie(new Cookie("access_token", "invalid-token"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden())
                .andExpect(content().string("Token is not valid"));
    }

    @Test
    void testGenerateDescriptionSuccess() throws Exception {
        AiDescriptionRequestDto request = new AiDescriptionRequestDto();
        request.setName("Test Property");

        AiDescriptionResponseDto expectedResponse = new AiDescriptionResponseDto("Cool place", "Title", List.of("Feature"));

        when(jwtTokenProvider.validateToken("valid-token")).thenReturn(null);
        when(aiService.generateDescription(any(AiDescriptionRequestDto.class))).thenReturn(expectedResponse);

        mockMvc.perform(post("/api/ai/generate-description")
                .cookie(new Cookie("access_token", "valid-token"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.generatedDescription").value("Cool place"))
                .andExpect(jsonPath("$.suggestedTitle").value("Title"));
    }
}
