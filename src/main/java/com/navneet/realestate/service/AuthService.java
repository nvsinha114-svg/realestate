package com.navneet.realestate.service;

import com.navneet.realestate.config.JwtTokenProvider;
import com.navneet.realestate.dto.ApiResponse;
import com.navneet.realestate.dto.SignInResponse;
import com.navneet.realestate.model.User;
import com.navneet.realestate.repository.UserRepository;
import org.apache.commons.lang3.RandomStringUtils;
import org.springframework.http.ResponseCookie;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import jakarta.servlet.http.HttpServletResponse;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final BrevoEmailService brevoEmailService;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(UserRepository userRepository,
                       BCryptPasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider,
                       BrevoEmailService brevoEmailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.brevoEmailService = brevoEmailService;
    }

    private String generateSecureOtp() {
        int number = secureRandom.nextInt(1000000);
        return String.format("%06d", number);
    }

    public ApiResponse signUp(String username, String email, String password) {
        if (userRepository.findByEmail(email) != null) {
            throw new RuntimeException("Email is already registered.");
        }
        if (userRepository.findByUsername(username) != null) {
            throw new RuntimeException("Username is already taken.");
        }

        String hashedPassword = passwordEncoder.encode(password);
        String otp = generateSecureOtp();
        String otpHash = passwordEncoder.encode(otp);

        User user = new User(username, email, hashedPassword);
        user.setEmailVerified(false);
        user.setOtpHash(otpHash);
        user.setOtpExpiresAt(Instant.now().plus(5, ChronoUnit.MINUTES));
        user.setOtpAttempts(0);
        user.setLastOtpSentAt(Instant.now());
        user.setOtpPurpose("REGISTRATION");

        userRepository.save(user);

        brevoEmailService.sendOtpEmail(email, otp, "REGISTRATION");

        return ApiResponse.otpRequired("OTP sent to your email", "REGISTRATION");
    }

    public ApiResponse verifyRegistrationOtp(String email, String inputOtp) {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            throw new RuntimeException("User not found.");
        }

        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            return ApiResponse.success("Email is already verified.");
        }

        if (!"REGISTRATION".equalsIgnoreCase(user.getOtpPurpose())) {
            throw new RuntimeException("Invalid verification request for registration.");
        }

        if (user.getOtpExpiresAt() == null || Instant.now().isAfter(user.getOtpExpiresAt())) {
            throw new RuntimeException("OTP code has expired. Please request a new one.");
        }

        if (user.getOtpAttempts() >= 5) {
            clearOtpData(user);
            userRepository.save(user);
            throw new RuntimeException("Maximum verification attempts exceeded. Please request a new OTP.");
        }

        user.setOtpAttempts(user.getOtpAttempts() + 1);
        userRepository.save(user);

        if (!passwordEncoder.matches(inputOtp, user.getOtpHash())) {
            throw new RuntimeException("Invalid OTP code.");
        }

        user.setEmailVerified(true);
        clearOtpData(user);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        return ApiResponse.success("Registration email verified successfully.");
    }

    public ApiResponse signIn(String email, String password) {
        User user = userRepository.findByEmail(email);

        if (user == null || !passwordEncoder.matches(password, user.getPassword())) {
            return ApiResponse.error("Wrong credentials!");
        }

        if (!Boolean.TRUE.equals(user.getEmailVerified())) {
            return ApiResponse.error("Email not verified. Please verify your email before signing in.");
        }

        String otp = generateSecureOtp();
        String otpHash = passwordEncoder.encode(otp);

        user.setOtpHash(otpHash);
        user.setOtpExpiresAt(Instant.now().plus(5, ChronoUnit.MINUTES));
        user.setOtpAttempts(0);
        user.setLastOtpSentAt(Instant.now());
        user.setOtpPurpose("LOGIN");

        userRepository.save(user);

        brevoEmailService.sendOtpEmail(email, otp, "LOGIN");

        return ApiResponse.otpRequired("OTP sent to your email", "LOGIN");
    }

    public SignInResponse verifyLoginOtp(String email, String inputOtp) {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            return new SignInResponse(false, "User not found.", null, null);
        }

        if (!"LOGIN".equalsIgnoreCase(user.getOtpPurpose())) {
            return new SignInResponse(false, "Invalid login OTP verification request.", null, null);
        }

        if (user.getOtpExpiresAt() == null || Instant.now().isAfter(user.getOtpExpiresAt())) {
            return new SignInResponse(false, "OTP code has expired. Please request a new one.", null, null);
        }

        if (user.getOtpAttempts() >= 5) {
            clearOtpData(user);
            userRepository.save(user);
            return new SignInResponse(false, "Maximum verification attempts exceeded. Please request a new OTP.", null, null);
        }

        user.setOtpAttempts(user.getOtpAttempts() + 1);
        userRepository.save(user);

        if (!passwordEncoder.matches(inputOtp, user.getOtpHash())) {
            return new SignInResponse(false, "Invalid OTP code.", null, null);
        }

        clearOtpData(user);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        String token = jwtTokenProvider.generateToken(user);
        ResponseCookie cookie = ResponseCookie.from("access_token", token)
                .httpOnly(true)
                .secure(true)
                .sameSite("None")
                .path("/")
                .maxAge(60 * 60)
                .build();

        user.setPassword("");

        return new SignInResponse(true, "Authentication successful", user, cookie);
    }

    public ApiResponse resendOtp(String email, String purpose) {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            throw new RuntimeException("User not found.");
        }

        if ("REGISTRATION".equalsIgnoreCase(purpose) && Boolean.TRUE.equals(user.getEmailVerified())) {
            return ApiResponse.success("Email is already verified.");
        }

        if (user.getLastOtpSentAt() != null && Instant.now().isBefore(user.getLastOtpSentAt().plusSeconds(60))) {
            long remainingSeconds = 60 - Duration.between(user.getLastOtpSentAt(), Instant.now()).getSeconds();
            throw new RuntimeException("Please wait " + Math.max(remainingSeconds, 1) + " seconds before requesting another OTP.");
        }

        String otp = generateSecureOtp();
        String otpHash = passwordEncoder.encode(otp);

        user.setOtpHash(otpHash);
        user.setOtpExpiresAt(Instant.now().plus(5, ChronoUnit.MINUTES));
        user.setOtpAttempts(0);
        user.setLastOtpSentAt(Instant.now());
        user.setOtpPurpose(purpose != null ? purpose.toUpperCase() : "REGISTRATION");

        userRepository.save(user);

        brevoEmailService.sendOtpEmail(email, otp, user.getOtpPurpose());

        return ApiResponse.otpRequired("OTP has been resent to your email.", user.getOtpPurpose());
    }

    public SignInResponse googleAuth(String email, String username, String avatar) {
        User existingUser = userRepository.findByEmail(email);

        if (existingUser != null) {
            existingUser.setEmailVerified(true);
            userRepository.save(existingUser);

            String token = jwtTokenProvider.generateToken(existingUser);
            ResponseCookie cookie = ResponseCookie.from("access_token", token)
                    .httpOnly(true)
                    .secure(true)
                    .sameSite("None")
                    .path("/")
                    .maxAge(60 * 60)
                    .build();

            existingUser.setPassword(null);
            return new SignInResponse(true, "success creating cookie", existingUser, cookie);
        } else {
            String generatedPassword = RandomStringUtils.random(8, true, true);
            String hashedPassword = passwordEncoder.encode(generatedPassword);

            User newUser = new User(username, email, hashedPassword, avatar);
            newUser.setEmailVerified(true);
            userRepository.save(newUser);

            String token = jwtTokenProvider.generateToken(newUser);
            ResponseCookie cookie = ResponseCookie.from("access_token", token)
                    .httpOnly(true)
                    .secure(true)
                    .sameSite("None")
                    .path("/")
                    .maxAge(60 * 60)
                    .build();

            newUser.setPassword(null);
            return new SignInResponse(true, "success creating cookie", newUser, cookie);
        }
    }

    public void signOut(HttpServletResponse response) {
        ResponseCookie cookie = ResponseCookie.from("access_token", "")
                .httpOnly(true)
                .secure(true)
                .sameSite("None")
                .path("/")
                .maxAge(0)
                .build();

        response.addHeader("Set-Cookie", cookie.toString());
    }

    private void clearOtpData(User user) {
        user.setOtpHash(null);
        user.setOtpExpiresAt(null);
        user.setOtpAttempts(0);
        user.setLastOtpSentAt(null);
        user.setOtpPurpose(null);
    }
}