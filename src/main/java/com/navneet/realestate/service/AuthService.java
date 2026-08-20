package com.navneet.realestate.service;

import com.navneet.realestate.config.JwtTokenProvider;
import com.navneet.realestate.dto.SignInResponse;
import com.navneet.realestate.model.User;
import com.navneet.realestate.repository.UserRepository;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.apache.commons.lang3.RandomStringUtils;

import jakarta.servlet.http.HttpServletResponse;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthService(UserRepository userRepository,
                       BCryptPasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider,
                       UserService userService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    public void signUp(String username, String email, String password) {

        try {
            String hashedPassword = passwordEncoder.encode(password);

            User user = new User(username, email, hashedPassword);

            userRepository.save(user);
        } catch (Exception e) {
            throw new RuntimeException("Error during user registration in service", e);
        }
    }

    public SignInResponse signIn(String email, String password) {

        User user = userRepository.findByEmail(email);

        if (user != null && passwordEncoder.matches(password, user.getPassword())) {

            String token = jwtTokenProvider.generateToken(user);

            ResponseCookie cookie = ResponseCookie.from("access_token", token)
                    .httpOnly(true)
                    .secure(true)
                    .sameSite("None")
                    .path("/")
                    .maxAge(60 * 60)
                    .build();

            user.setPassword("");

            return new SignInResponse(true, "success creating cookie", user, cookie);

        } else {
            return new SignInResponse(false, "Wrong credentials!", null, null);
        }
    }

    public SignInResponse googleAuth(String email, String username, String avatar) {

        User existingUser = userRepository.findByEmail(email);

        if (existingUser != null) {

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

            userRepository.save(newUser);

            String token = jwtTokenProvider.generateToken(newUser);

            ResponseCookie cookie = ResponseCookie.from("access_token", token)
                    .httpOnly(true)
                    .secure(true)
                    .sameSite("None")
                    .path("/")
                    .maxAge(60 * 60)
                    .build();

            System.out.println("####### user doesn't exist details are: " + newUser.toString());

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
}