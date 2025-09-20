package com.jlp_backend.controller;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;


@RestController
@RequestMapping("/oauth2")
@RequiredArgsConstructor
public class Oauth2Controller {
    @GetMapping("/login/google")
    public void loginGoogle(HttpServletResponse response) throws IOException {
        response.sendRedirect("/tokoro-api-application/v1/oauth2/authorization/google");
    }

    @GetMapping("/login/facebook")
    public void loginFacebook(HttpServletResponse response) throws IOException {
        response.sendRedirect("/tokoro-api-application/v1/oauth2/authorization/facebook");
    }
 }
