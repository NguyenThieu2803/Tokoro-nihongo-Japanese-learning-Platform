package com.jlp_backend.provider;

import org.springframework.security.core.GrantedAuthority;

import java.util.Collection;

public class CustomUserDetails extends org.springframework.security.core.userdetails.User {
    private final boolean isOAuthUser;
    private final String password;

    public CustomUserDetails(String username, String password,
                             Collection<? extends GrantedAuthority> authorities,
                             boolean isOAuthUser) {
        super(username, password, authorities);
        this.isOAuthUser = isOAuthUser;
        this.password = password;
    }

    public boolean isOAuthUser() {
        return isOAuthUser;
    }

    @Override
    public String getPassword() {
        return this.password;
    }
}


