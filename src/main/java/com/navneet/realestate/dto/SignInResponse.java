package com.navneet.realestate.dto;

import com.navneet.realestate.model.User;
import org.springframework.http.ResponseCookie;

public record SignInResponse(boolean success, String message, User user, ResponseCookie cookie) {

}