package com.jlp_backend.filter.oauth2;

import com.jlp_backend.config.AppProperties;
import com.jlp_backend.config.RedirectUriProperties;
import com.jlp_backend.entity.User;
import com.jlp_backend.service.Oauth2Service;
import com.jlp_backend.util.CookieUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class OAuth2AuthenticationSuccessHandler implements AuthenticationSuccessHandler {
    private final Oauth2Service oauth2Service;
    private final RedirectUriProperties redirectUriProperties;
    private final AppProperties appProperties;
    @Value("${jwt.access-token-expiration}")
    private long accessTokenExpiration;

    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpiration;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        if (authentication instanceof OAuth2AuthenticationToken oAuth2Token) {
            OAuth2User oAuth2User = oAuth2Token.getPrincipal();
            if (!(oAuth2User instanceof DefaultOAuth2User)) {
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Unexpected OAuth2User type");
                return;
            }

            CustomOAuth2User customUser = new CustomOAuth2User(oAuth2User);
            User user = oauth2Service.processOAuth2User(oAuth2Token, customUser);
            String accessToken = oauth2Service.generateAccessToken(user);
            String refreshToken = oauth2Service.generateRefreshToken(user);
            String domain = appProperties.getCookieDomain();
            response.addHeader(HttpHeaders.SET_COOKIE, CookieUtil.createCookie("accessToken", accessToken,  accessTokenExpiration, domain).toString());
            response.addHeader(HttpHeaders.SET_COOKIE, CookieUtil.createCookie("refreshToken", refreshToken, refreshTokenExpiration, domain).toString());
            response.sendRedirect(redirectUriProperties.getSuccess());
        } else {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Unsupported authentication type");
        }
    }
}
