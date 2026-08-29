package com.navneet.realestate;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.navneet.realestate.dto.ResendOtpRequest;
import com.navneet.realestate.dto.UserSigninRequest;
import com.navneet.realestate.dto.UserSignupRequest;
import com.navneet.realestate.dto.VerifyOtpRequest;
import com.navneet.realestate.model.User;
import com.navneet.realestate.repository.UserRepository;
import com.navneet.realestate.service.BrevoEmailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class AuthOtpIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private BrevoEmailService brevoEmailService;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
        doNothing().when(brevoEmailService).sendOtpEmail(anyString(), anyString(), anyString());
    }

    // ==========================================
    // REGISTRATION OTP TESTS
    // ==========================================

    @Test
    @DisplayName("Successful registration saves unverified user and sends OTP via Brevo")
    void testSuccessfulRegistration() throws Exception {
        UserSignupRequest request = new UserSignupRequest("testuser", "test@example.com", "password123");

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.otpRequired", is(true)))
                .andExpect(jsonPath("$.purpose", is("REGISTRATION")));

        User user = userRepository.findByEmail("test@example.com");
        assertNotNull(user);
        assertFalse(user.isEmailVerified());
        assertNotNull(user.getOtpHash());
        assertEquals("REGISTRATION", user.getOtpPurpose());

        verify(brevoEmailService, times(1)).sendOtpEmail(eq("test@example.com"), anyString(), eq("REGISTRATION"));
    }

    @Test
    @DisplayName("Duplicate email registration is rejected")
    void testDuplicateEmailRegistration() throws Exception {
        User user = new User("existinguser", "duplicate@example.com", passwordEncoder.encode("password123"));
        userRepository.save(user);

        UserSignupRequest request = new UserSignupRequest("newuser", "duplicate@example.com", "password123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", containsString("already registered")));
    }

    @Test
    @DisplayName("Registration OTP verification succeeds and activates user")
    void testRegistrationOtpVerificationSuccess() throws Exception {
        ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);

        UserSignupRequest signupReq = new UserSignupRequest("reguser", "reg@example.com", "password123");
        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(signupReq)))
                .andExpect(status().isOk());

        verify(brevoEmailService).sendOtpEmail(eq("reg@example.com"), otpCaptor.capture(), eq("REGISTRATION"));
        String capturedOtp = otpCaptor.getValue();

        VerifyOtpRequest verifyReq = new VerifyOtpRequest("reg@example.com", capturedOtp);

        mockMvc.perform(post("/api/auth/verify-registration-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.message", containsString("verified successfully")));

        User verifiedUser = userRepository.findByEmail("reg@example.com");
        assertTrue(verifiedUser.isEmailVerified());
        assertNull(verifiedUser.getOtpHash());
    }

    @Test
    @DisplayName("Invalid registration OTP is rejected")
    void testInvalidRegistrationOtp() throws Exception {
        UserSignupRequest signupReq = new UserSignupRequest("user1", "user1@example.com", "password123");
        mockMvc.perform(post("/api/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupReq)));

        VerifyOtpRequest verifyReq = new VerifyOtpRequest("user1@example.com", "000000");

        mockMvc.perform(post("/api/auth/verify-registration-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", containsString("Invalid OTP")));
    }

    @Test
    @DisplayName("Expired registration OTP is rejected")
    void testExpiredRegistrationOtp() throws Exception {
        User user = new User("expuser", "exp@example.com", passwordEncoder.encode("password123"));
        user.setEmailVerified(false);
        user.setOtpHash(passwordEncoder.encode("123456"));
        user.setOtpExpiresAt(Instant.now().minus(10, ChronoUnit.MINUTES));
        user.setOtpPurpose("REGISTRATION");
        userRepository.save(user);

        VerifyOtpRequest verifyReq = new VerifyOtpRequest("exp@example.com", "123456");

        mockMvc.perform(post("/api/auth/verify-registration-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("expired")));
    }

    @Test
    @DisplayName("OTP cannot be reused after verification")
    void testOtpReusePrevention() throws Exception {
        ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);

        UserSignupRequest signupReq = new UserSignupRequest("reuseuser", "reuse@example.com", "password123");
        mockMvc.perform(post("/api/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signupReq)));

        verify(brevoEmailService).sendOtpEmail(eq("reuse@example.com"), otpCaptor.capture(), eq("REGISTRATION"));
        String capturedOtp = otpCaptor.getValue();

        VerifyOtpRequest verifyReq = new VerifyOtpRequest("reuse@example.com", capturedOtp);

        // First verification succeeds
        mockMvc.perform(post("/api/auth/verify-registration-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyReq)))
                .andExpect(status().isOk());

        // Second attempt with same OTP fails
        mockMvc.perform(post("/api/auth/verify-registration-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", containsString("already verified")));
    }

    @Test
    @DisplayName("Maximum OTP verification attempts limit is enforced")
    void testMaximumAttemptsEnforced() throws Exception {
        User user = new User("maxuser", "max@example.com", passwordEncoder.encode("password123"));
        user.setEmailVerified(false);
        user.setOtpHash(passwordEncoder.encode("123456"));
        user.setOtpExpiresAt(Instant.now().plus(5, ChronoUnit.MINUTES));
        user.setOtpAttempts(5);
        user.setOtpPurpose("REGISTRATION");
        userRepository.save(user);

        VerifyOtpRequest verifyReq = new VerifyOtpRequest("max@example.com", "123456");

        mockMvc.perform(post("/api/auth/verify-registration-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("Maximum verification attempts exceeded")));
    }

    // ==========================================
    // LOGIN OTP TESTS
    // ==========================================

    @Test
    @DisplayName("Correct credentials trigger login OTP and withhold JWT cookie")
    void testLoginTriggersOtpWithoutJwt() throws Exception {
        User user = new User("loginuser", "login@example.com", passwordEncoder.encode("password123"));
        user.setEmailVerified(true);
        userRepository.save(user);

        UserSigninRequest loginReq = new UserSigninRequest("login@example.com", "password123");

        MvcResult result = mockMvc.perform(post("/api/auth/signin")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.otpRequired", is(true)))
                .andExpect(jsonPath("$.purpose", is("LOGIN")))
                .andReturn();

        // Verify Set-Cookie header is NOT present before login OTP verification
        String cookieHeader = result.getResponse().getHeader("Set-Cookie");
        assertNull(cookieHeader);

        verify(brevoEmailService, times(1)).sendOtpEmail(eq("login@example.com"), anyString(), eq("LOGIN"));
    }

    @Test
    @DisplayName("Incorrect credentials during login are rejected")
    void testIncorrectLoginCredentialsRejected() throws Exception {
        User user = new User("loginuser", "login@example.com", passwordEncoder.encode("password123"));
        user.setEmailVerified(true);
        userRepository.save(user);

        UserSigninRequest loginReq = new UserSigninRequest("login@example.com", "wrongpassword");

        mockMvc.perform(post("/api/auth/signin")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", containsString("Wrong credentials")));
    }

    @Test
    @DisplayName("Unverified account signin is rejected")
    void testUnverifiedAccountSigninRejected() throws Exception {
        User user = new User("unveruser", "unver@example.com", passwordEncoder.encode("password123"));
        user.setEmailVerified(false);
        userRepository.save(user);

        UserSigninRequest loginReq = new UserSigninRequest("unver@example.com", "password123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message", containsString("Email not verified")));
    }

    @Test
    @DisplayName("Login OTP verification succeeds and issues JWT access token cookie")
    void testLoginOtpVerificationSuccess() throws Exception {
        ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);

        User user = new User("verlogin", "verlogin@example.com", passwordEncoder.encode("password123"));
        user.setEmailVerified(true);
        userRepository.save(user);

        UserSigninRequest loginReq = new UserSigninRequest("verlogin@example.com", "password123");
        mockMvc.perform(post("/api/auth/signin")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginReq)));

        verify(brevoEmailService).sendOtpEmail(eq("verlogin@example.com"), otpCaptor.capture(), eq("LOGIN"));
        String capturedOtp = otpCaptor.getValue();

        VerifyOtpRequest verifyReq = new VerifyOtpRequest("verlogin@example.com", capturedOtp);

        mockMvc.perform(post("/api/auth/verify-login-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyReq)))
                .andExpect(status().isOk())
                .andExpect(header().exists("Set-Cookie"))
                .andExpect(header().string("Set-Cookie", containsString("access_token=")))
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.user.email", is("verlogin@example.com")));
    }

    @Test
    @DisplayName("Invalid login OTP code is rejected")
    void testInvalidLoginOtp() throws Exception {
        User user = new User("invalidotpuser", "invalidotp@example.com", passwordEncoder.encode("password123"));
        user.setEmailVerified(true);
        user.setOtpHash(passwordEncoder.encode("654321"));
        user.setOtpExpiresAt(Instant.now().plus(5, ChronoUnit.MINUTES));
        user.setOtpPurpose("LOGIN");
        userRepository.save(user);

        VerifyOtpRequest verifyReq = new VerifyOtpRequest("invalidotp@example.com", "111111");

        mockMvc.perform(post("/api/auth/verify-login-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(verifyReq)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message", containsString("Invalid OTP")));
    }

    // ==========================================
    // RESEND OTP & RATE LIMIT TESTS
    // ==========================================

    @Test
    @DisplayName("Resend OTP enforces 60-second cooldown rate limit")
    void testResendOtpRateLimiting() throws Exception {
        User user = new User("resenduser", "resend@example.com", passwordEncoder.encode("password123"));
        user.setEmailVerified(false);
        user.setLastOtpSentAt(Instant.now());
        user.setOtpPurpose("REGISTRATION");
        userRepository.save(user);

        ResendOtpRequest resendReq = new ResendOtpRequest("resend@example.com", "REGISTRATION");

        mockMvc.perform(post("/api/auth/resend-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(resendReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("Please wait")));
    }

    @Test
    @DisplayName("Resend OTP succeeds after cooldown period expires")
    void testResendOtpSuccessAfterCooldown() throws Exception {
        User user = new User("resenduser2", "resend2@example.com", passwordEncoder.encode("password123"));
        user.setEmailVerified(false);
        user.setLastOtpSentAt(Instant.now().minus(65, ChronoUnit.SECONDS));
        user.setOtpPurpose("REGISTRATION");
        userRepository.save(user);

        ResendOtpRequest resendReq = new ResendOtpRequest("resend2@example.com", "REGISTRATION");

        mockMvc.perform(post("/api/auth/resend-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(resendReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.message", containsString("resent")));

        verify(brevoEmailService).sendOtpEmail(eq("resend2@example.com"), anyString(), eq("REGISTRATION"));
    }

    // ==========================================
    // BREVO EMAIL SERVICE UNIT TEST
    // ==========================================

    @Test
    @DisplayName("BrevoEmailService dry run mode when API key is unconfigured")
    void testBrevoEmailServiceDryRun() {
        BrevoEmailService dryRunService = new BrevoEmailService("", "noreply@example.com");
        assertDoesNotThrow(() -> dryRunService.sendOtpEmail("test@example.com", "123456", "REGISTRATION"));
    }
}
