package com.jlp_backend.service;

import com.jlp_backend.entity.Learner;
import com.jlp_backend.entity.Role;
import com.jlp_backend.entity.User;
import com.jlp_backend.enums.Provider;
import com.jlp_backend.filter.oauth2.CustomOAuth2User;
import com.jlp_backend.repository.LearnerRepository;
import com.jlp_backend.repository.LevelRepository;
import com.jlp_backend.repository.RoleRepository;
import com.jlp_backend.repository.UserRepository;
import com.jlp_backend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;


@Service
@RequiredArgsConstructor
public class Oauth2Service {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final WalletService walletService;
    private final LearnerRepository learnerRepository;
    private final LevelRepository levelRepository;

    @Value("${jwt.access-token-expiration}")
    private long accessTokenExpiration;

    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpiration;

    @Transactional
    public User processOAuth2User(OAuth2AuthenticationToken oAuth2Token, CustomOAuth2User customUser) {
        String email = customUser.getEmail();
        String provider = oAuth2Token.getAuthorizedClientRegistrationId();
        String avatar = getAvatar(oAuth2Token, customUser);
        Map<String, String> names = getUserNames(oAuth2Token, customUser);
        String firstName = names.get("firstName");
        String lastName = names.get("lastName");

        return userRepository.findByEmail(email).orElseGet(() -> {
            User user = new User();
            user.setEmail(email);
            user.setFirstName(firstName);
            user.setLastName(lastName);
            Role role = roleRepository.findByName(com.jlp_backend.enums.Role.LEARNER.name())
                    .orElseThrow(() -> new RuntimeException("Role not found"));
            user.setRoles(Set.of(role));
            user.setPassword(null);
            user.setAvatar(avatar);
            user.setStatus(true);
            user.setStatus(true);
            user.setLevel(levelRepository.getLevelByLevelName("N5").orElseThrow(() -> new RuntimeException("Level not found")));
            user.setProvider(Provider.valueOf(provider.toUpperCase()));
            User savedUser = userRepository.save(user);
            // Create and save Learner object
            Learner learner = new Learner();
            learner.setUser(savedUser);
            learnerRepository.save(learner);

            walletService.createWallet(savedUser.getUserId());
            return savedUser;
        });
    }




    public String generateAccessToken(User user) {
        List<String> roles = user.getRoles().stream()
                .map(Role::getName)
                .toList();
        return JwtUtil.generateToken(
                String.valueOf(user.getUserId()),
                user.getEmail(),
                roles,
                accessTokenExpiration);
    }

    public String generateRefreshToken(User user) {
        List<String> roles = user.getRoles().stream()
                .map(Role::getName)
                .toList();
        return JwtUtil.generateToken(
                String.valueOf(user.getUserId()),
                user.getEmail(),
                roles,
                refreshTokenExpiration);
    }

    private String getAvatar(OAuth2AuthenticationToken oAuth2Token, CustomOAuth2User customUser) {
        String provider = oAuth2Token.getAuthorizedClientRegistrationId();
        return switch (provider) {
            case "google" -> (String) customUser.getAttributes().get("picture");
            case "facebook" -> Optional.ofNullable((Map<String, Object>) customUser.getAttributes().get("picture"))
                    .map(picture -> (Map<String, Object>) picture.get("data"))
                    .map(data -> (String) data.get("url"))
                    .orElse(null);
            default -> null;
        };
    }

    private Map<String, String> getUserNames(OAuth2AuthenticationToken oAuth2Token, CustomOAuth2User customUser) {
        String provider = oAuth2Token.getAuthorizedClientRegistrationId();

        return switch (provider) {
            case "google" -> Map.of(
                    "firstName", Optional.ofNullable((String) customUser.getAttributes().get("given_name")).orElse(""),
                    "lastName", Optional.ofNullable((String) customUser.getAttributes().get("family_name")).orElse("")
            );
            case "facebook" -> {
//                System.out.println("Facebook Attributes: " + customUser.getAttributes());
                String fullName = (String) customUser.getAttributes().get("name");
                String[] names = fullName != null ? fullName.trim().split("\\s+") : new String[]{};

                String firstName = "";
                String lastName = "";

                if (names.length == 1) {
                    firstName = names[0];
                } else if (names.length == 2) {
                    firstName = names[0];
                    lastName = names[1];
                } else if (names.length >= 3) {
                    firstName = names[0];
                    lastName = String.join(" ", Arrays.copyOfRange(names, 1, names.length));
                }

                yield Map.of(
                        "firstName", firstName,
                        "lastName", lastName
                );
            }

            default -> Map.of(
                    "firstName", "",
                    "lastName", ""
            );
        };
    }


}
