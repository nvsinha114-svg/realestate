package com.navneet.realestate.dto;

import com.navneet.realestate.model.User;
import jakarta.servlet.http.Cookie;

public record SignInResponse(boolean success, String message, User user, Cookie cookie) {

}
