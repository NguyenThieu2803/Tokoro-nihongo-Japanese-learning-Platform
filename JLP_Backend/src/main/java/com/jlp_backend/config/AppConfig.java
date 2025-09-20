package com.jlp_backend.config;

import com.jlp_backend.provider.CustomAuthenticationProvider;
import com.jlp_backend.service.CustomUserDetailsServiceImpl;
import com.jlp_backend.service.interfaces.CustomUserDetailsService;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.client.RestTemplate;
@Configuration
@EnableConfigurationProperties({AppProperties.class, RedirectUriProperties.class})
public class AppConfig {

    @Bean
    public AuthenticationProvider authenticationProvider(CustomUserDetailsServiceImpl userDetailsService, PasswordEncoder passwordEncoder) {
        return new CustomAuthenticationProvider(userDetailsService, passwordEncoder);
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }

}
