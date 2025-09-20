package com.jlp_backend.service;

import com.jlp_backend.entity.User;
import com.jlp_backend.enums.Provider;
import com.jlp_backend.provider.CustomUserDetails;
import com.jlp_backend.repository.UserRepository;
import com.jlp_backend.service.interfaces.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collection;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsServiceImpl implements CustomUserDetailsService {
    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        System.out.println(">>> loadUserByUsername called with: " + username);
        return loadUserByEmail(username);
    }

    @Override
    public UserDetails loadUserByEmail(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        boolean isOAuthUser = user.getProvider() == Provider.GOOGLE || user.getProvider() == Provider.FACEBOOK;

        // Nếu là OAuth user, password để "" nhưng không sử dụng để xác thực nên không sao
        String password = user.getPassword() != null ? user.getPassword() : "";

        return new CustomUserDetails(
                user.getEmail(),
                password,
                getAuthorities(user),
                isOAuthUser
        );
    }

    @Override
    public Boolean isUserLocked(String email) {
        return userRepository.findByEmail(email)
                .map(User::getStatus)
                .orElse(false);
    }

    private Collection<? extends GrantedAuthority> getAuthorities(User user) {
        return user.getRoles().stream()
                .map(role -> new SimpleGrantedAuthority("ROLE_" + role.getName())).toList();
    }
}
