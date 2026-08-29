package com.navneet.realestate.controller;

import com.navneet.realestate.dto.ApiResponse;
import com.navneet.realestate.dto.GoogleAuthRequest;
import com.navneet.realestate.dto.ResendOtpRequest;
import com.navneet.realestate.dto.SignInResponse;
import com.navneet.realestate.dto.UserSigninRequest;
import com.navneet.realestate.dto.UserSignupRequest;
import com.navneet.realestate.dto.VerifyOtpRequest;
import com.navneet.realestate.service.AuthService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping({"/signup", "/register"})
    public ResponseEntity<ApiResponse> signUp(@RequestBody UserSignupRequest request) {
        try {
            ApiResponse response = authService.signUp(request.getUsername(), request.getEmail(), request.getPassword());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage() != null ? e.getMessage() : "Error during user registration"));
        }
    }

    @PostMapping("/verify-registration-otp")
    public ResponseEntity<ApiResponse> verifyRegistrationOtp(@RequestBody VerifyOtpRequest request) {
        try {
            ApiResponse response = authService.verifyRegistrationOtp(request.getEmail(), request.getOtp());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage() != null ? e.getMessage() : "Verification failed"));
        }
    }

    @PostMapping({"/signin", "/login"})
    public ResponseEntity<ApiResponse> signIn(@RequestBody UserSigninRequest request) {
        try {
            ApiResponse response = authService.signIn(request.getEmail(), request.getPassword());
            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage() != null ? e.getMessage() : "Error during sign-in"));
        }
    }

    @PostMapping("/verify-login-otp")
    public ResponseEntity<ApiResponse> verifyLoginOtp(@RequestBody VerifyOtpRequest request, HttpServletResponse response) {
        try {
            SignInResponse signInResponse = authService.verifyLoginOtp(request.getEmail(), request.getOtp());
            if (signInResponse.success()) {
                if (signInResponse.cookie() != null) {
                    response.addHeader("Set-Cookie", signInResponse.cookie().toString());
                }
                return ResponseEntity.ok(new ApiResponse(true, signInResponse.user(), null, signInResponse.message()));
            } else {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error(signInResponse.message()));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage() != null ? e.getMessage() : "Login OTP verification failed"));
        }
    }

    @PostMapping("/resend-otp")
    public ResponseEntity<ApiResponse> resendOtp(@RequestBody ResendOtpRequest request) {
        try {
            ApiResponse response = authService.resendOtp(request.getEmail(), request.getPurpose());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage() != null ? e.getMessage() : "Failed to resend OTP"));
        }
    }

    @PostMapping("/googleAuth")
    public ResponseEntity<ApiResponse> googleAuth(@RequestBody GoogleAuthRequest googleAuthRequest, HttpServletResponse response) {
        try {
            SignInResponse signInResponse = authService.googleAuth(
                    googleAuthRequest.getEmail(),
                    googleAuthRequest.getUsername(),
                    googleAuthRequest.getAvatar()
            );

            if (signInResponse.success()) {
                if (signInResponse.cookie() != null) {
                    response.addHeader("Set-Cookie", signInResponse.cookie().toString());
                }
                return ResponseEntity.ok(new ApiResponse(true, signInResponse.user(), null, "Authentication successful"));
            } else {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ApiResponse.error(signInResponse.message()));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Google authentication failed"));
        }
    }

    @GetMapping("/signout")
    public ResponseEntity<ApiResponse> signOut(HttpServletResponse response) {
        try {
            authService.signOut(response);
            return ResponseEntity.ok(ApiResponse.success("Sign-out successful!"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Error during sign-out"));
        }
    }
}
