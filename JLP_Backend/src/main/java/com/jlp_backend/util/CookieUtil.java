package com.jlp_backend.util;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;

import java.util.Arrays;
import java.util.Optional;


public class CookieUtil {
    public static ResponseCookie createCookie(String name, String value, long maxAge, String domain) {
        return ResponseCookie.from(name, value)
                .maxAge(maxAge)
                .path("/")
                .domain(domain)
                .secure(true)
                .httpOnly(true)
                .sameSite("None")
                .build();
    }

    public static Optional<String> getCookieValue(HttpServletRequest request, String name) {
        return Arrays.stream(Optional.ofNullable(request.getCookies()).orElse(new Cookie[0]))
                .filter(cookie -> name.equals(cookie.getName()))
                .map(Cookie::getValue)
                .findFirst();
    }

    public static String createExpiredCookie(HttpServletResponse response, String name, String domain) {
        ResponseCookie expiredCookie = ResponseCookie.from(name, "")
                .maxAge(0)
                .path("/")
                .domain(domain)
                .secure(true)
                .httpOnly(true)
                .sameSite("None")
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, expiredCookie.toString());
        return name;
    }
}
