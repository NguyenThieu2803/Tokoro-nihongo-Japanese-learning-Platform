package com.jlp_backend.service;

import com.jlp_backend.config.AppProperties;
import com.jlp_backend.dto.RoleDto;
import com.jlp_backend.dto.request.AuthRequest;
import com.jlp_backend.dto.request.RegisterRequest;
import com.jlp_backend.dto.response.AuthResponse;
import com.jlp_backend.dto.response.LoginResponse;
import com.jlp_backend.dto.response.RegisterResponse;
import com.jlp_backend.entity.Learner;
import com.jlp_backend.entity.Role;
import com.jlp_backend.entity.User;
import com.jlp_backend.exception.EmailExistsException;
import com.jlp_backend.exception.NotFoundException;
import com.jlp_backend.exception.UnauthorizedException;
import com.jlp_backend.mapper.UserMapper;
import com.jlp_backend.repository.LearnerRepository;
import com.jlp_backend.repository.LevelRepository;
import com.jlp_backend.repository.RoleRepository;
import com.jlp_backend.repository.UserRepository;
import com.jlp_backend.service.interfaces.AuthService;
import com.jlp_backend.util.CookieUtil;
import com.jlp_backend.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final AuthenticationManager authManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserMapper userMapper;
    private final RoleRepository roleRepository;
    private final WalletService walletService;
    private final AppProperties appProperties;
    private static final Logger logger = LoggerFactory.getLogger(AuthServiceImpl.class);
    private final LearnerRepository learnerRepository;
    private final LevelRepository levelRepository;

    @Value("${jwt.access-token-expiration}")
    private long accessTokenExpiration;

    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpiration;

    private static final String ACCESS_TOKEN = "accessToken";
    private static final String REFRESH_TOKEN = "refreshToken";

    @Override
    public LoginResponse login(AuthRequest request, HttpServletResponse response) {
        try {
            User userEntity = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new NotFoundException("User not found"));
            if (!userEntity.getStatus()) {
                throw new NotFoundException("User is locked. Please contact admin");
            }
            authManager.authenticate(new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
            List<String> roles = userEntity.getRoles().stream()
                    .map(Role::getName)
                    .toList();
            String accessToken = JwtUtil.generateToken(
                    String.valueOf(userEntity.getUserId()),
                    userEntity.getEmail(),
                    roles,
                    accessTokenExpiration);
            String refreshToken = JwtUtil.generateToken(String.valueOf(userEntity.getUserId()),
                    userEntity.getEmail(),
                    roles, refreshTokenExpiration);


            logger.warn("Cookie at {}", HttpHeaders.SET_COOKIE);
            String domain = appProperties.getCookieDomain();
            response.addHeader(HttpHeaders.SET_COOKIE, CookieUtil.createCookie(ACCESS_TOKEN, accessToken, accessTokenExpiration, domain).toString());
            response.addHeader(HttpHeaders.SET_COOKIE, CookieUtil.createCookie(REFRESH_TOKEN, refreshToken, refreshTokenExpiration, domain).toString());

            Set<RoleDto> roleDtos = getRoleDTOs(userEntity);
            String fullName = userEntity.getFirstName() + " " + userEntity.getLastName();
            return new LoginResponse(String.valueOf(userEntity.getUserId()), fullName, userEntity.getAvatar(), roleDtos);

        } catch (BadCredentialsException ex) {
            throw new BadCredentialsException("Invalid email or password");
        }
    }

    @Override
    public AuthResponse refreshToken(HttpServletRequest request, HttpServletResponse response) {
        Optional<String> jwtOpt = CookieUtil.getCookieValue(request, REFRESH_TOKEN);
        if (jwtOpt.isEmpty()) {
            throw new UnauthorizedException("Refresh token not found!");
        }

        String jwt = jwtOpt.get();
        String email = JwtUtil.extractEmail(jwt);

        User userEntity = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("User not found"));

        String accessToken = JwtUtil.generateToken(
                String.valueOf(userEntity.getUserId()),
                email,
                JwtUtil.extractRoles(jwt),
                accessTokenExpiration
        );
        String domain = appProperties.getCookieDomain();
        response.addHeader(HttpHeaders.SET_COOKIE, CookieUtil.createCookie(ACCESS_TOKEN, accessToken, accessTokenExpiration, domain).toString());

        return new AuthResponse(accessToken);
    }

    @Override
    public LoginResponse me(HttpServletRequest request) {
        String token = CookieUtil.getCookieValue(request, ACCESS_TOKEN)
                .orElseThrow(() -> new UnauthorizedException("Access token not found"));
        String email = JwtUtil.extractEmail(token);
        User userEntity = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("User not found"));

        Set<RoleDto> roleDtos = getRoleDTOs(userEntity);
        String fullName = userEntity.getFirstName() + " " + userEntity.getLastName();
        return new LoginResponse(String.valueOf(userEntity.getUserId()), fullName, userEntity.getAvatar(), roleDtos);

    }

    @Override
    public RegisterResponse register(RegisterRequest registerRequest) {
        if (userRepository.findByEmail(registerRequest.getEmail()).isPresent()) {
            throw new EmailExistsException("Email already exists");
        }

        // Tạo User thông qua mapper
        User user = userMapper.toRegisterEntity(registerRequest);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setFirstName("Unknown");
        user.setLastName("");
        user.setAvatar("https://i.pinimg.com/736x/bc/43/98/bc439871417621836a0eeea768d60944.jpg");
        user.setStatus(true);
        user.setLevel(levelRepository.getLevelByLevelName("N5").orElseThrow(() -> new RuntimeException("Level not found")));
        // Gán role mặc định
        Set<Role> roles = new HashSet<>();
        Role defaultRole = roleRepository.findByName(com.jlp_backend.enums.Role.LEARNER.name())
                .orElseThrow(() -> new RuntimeException("Default role not found"));
        roles.add(defaultRole);
        user.setRoles(roles);
        userRepository.save(user);
        // Lưu Learner vào database
        Learner learner = new Learner();
        learner.setUser(user);
        learnerRepository.save(learner);
//       create wallet
        walletService.createWallet(user.getUserId());
        return new RegisterResponse(user.getEmail());
    }


    /**
     * Pritvate metod to get roleDTOs
     */

    private Set<RoleDto> getRoleDTOs(User userEntity) {
        return userEntity.getRoles().stream()
                .map(role -> new RoleDto(role.getName(), role.getDescription()))
                .collect(Collectors.toSet());
    }
}
