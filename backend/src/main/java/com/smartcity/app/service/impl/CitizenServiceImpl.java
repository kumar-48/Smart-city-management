package com.smartcity.app.service.impl;

import com.smartcity.app.dto.AuthDtos.UpdateProfileRequest;
import com.smartcity.app.dto.AuthDtos.UserResponse;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.entity.Role;
import com.smartcity.app.entity.User;
import com.smartcity.app.exception.ResourceNotFoundException;
import com.smartcity.app.repository.UserRepository;
import com.smartcity.app.security.CustomUserDetails;
import com.smartcity.app.service.CitizenService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
public class CitizenServiceImpl implements CitizenService {

    private static final Set<String> ALLOWED_SORTS = Set.of("createdAt", "fullName", "email", "active");
    private final UserRepository userRepository;

    public CitizenServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<UserResponse> getAllCitizens(String search, int page, int size, String sortBy, String sortDir) {
        String safeSort = ALLOWED_SORTS.contains(sortBy) ? sortBy : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(direction, safeSort));

        Page<User> users = userRepository.findByRoleWithSearch(Role.CITIZEN, search == null ? null : search.trim(), pageable);
        return PageResponse.from(users.map(this::toResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCitizenById(Long id, CustomUserDetails currentUser) {
        if (currentUser.getRole() != Role.ADMIN && !currentUser.getId().equals(id)) {
            throw new AccessDeniedException("You can only view your own profile");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return toResponse(user);
    }

    @Override
    @Transactional
    public UserResponse updateCitizen(Long id, UpdateProfileRequest request, CustomUserDetails currentUser) {
        if (currentUser.getRole() != Role.ADMIN && !currentUser.getId().equals(id)) {
            throw new AccessDeniedException("You can only update your own profile");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone() != null && !request.phone().isBlank() ? request.phone().trim() : null);
        user.setAddress(request.address() != null && !request.address().isBlank() ? request.address().trim() : null);

        if (currentUser.getRole() == Role.ADMIN && request.active() != null) {
            user.setActive(request.active());
        }

        return toResponse(userRepository.save(user));
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getAddress(),
                user.getRole(),
                user.isActive(),
                null,
                null,
                null,
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
