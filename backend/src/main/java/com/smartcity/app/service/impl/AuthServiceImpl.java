package com.smartcity.app.service.impl;

import com.smartcity.app.dto.AuthDtos.*;
import com.smartcity.app.entity.Officer;
import com.smartcity.app.entity.Role;
import com.smartcity.app.entity.User;
import com.smartcity.app.exception.DuplicateResourceException;
import com.smartcity.app.exception.ResourceNotFoundException;
import com.smartcity.app.repository.OfficerRepository;
import com.smartcity.app.repository.UserRepository;
import com.smartcity.app.security.CustomUserDetails;
import com.smartcity.app.security.JwtService;
import com.smartcity.app.service.AuthService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final OfficerRepository officerRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthServiceImpl(
            UserRepository userRepository,
            OfficerRepository officerRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.officerRepository = officerRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setPhone(trimOrNull(request.phone()));
        user.setAddress(trimOrNull(request.address()));
        user.setRole(Role.CITIZEN);
        user.setActive(true);

        User saved = userRepository.save(user);
        CustomUserDetails details = new CustomUserDetails(saved);
        String token = jwtService.generateToken(details);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), toUserResponse(saved));
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        CustomUserDetails principal = (CustomUserDetails) authentication.getPrincipal();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User account not found"));

        String token = jwtService.generateToken(principal);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), toUserResponse(user));
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toUserResponse(user);
    }

    private UserResponse toUserResponse(User user) {
        Long officerId = null;
        Long departmentId = null;
        String departmentName = null;

        if (user.getRole() == Role.DEPARTMENT_OFFICER) {
            Officer officer = officerRepository.findByUserId(user.getId()).orElse(null);
            if (officer != null) {
                officerId = officer.getId();
                if (officer.getDepartment() != null) {
                    departmentId = officer.getDepartment().getId();
                    departmentName = officer.getDepartment().getName();
                }
            }
        }

        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getAddress(),
                user.getRole(),
                user.isActive(),
                officerId,
                departmentId,
                departmentName,
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }

    private String trimOrNull(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }
}
