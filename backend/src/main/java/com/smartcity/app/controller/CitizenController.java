package com.smartcity.app.controller;

import com.smartcity.app.dto.AuthDtos.UpdateProfileRequest;
import com.smartcity.app.dto.AuthDtos.UserResponse;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.security.CustomUserDetails;
import com.smartcity.app.service.CitizenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/citizens")
@Tag(name = "Citizens", description = "Citizen directory and profile management")
public class CitizenController {

    private final CitizenService citizenService;

    public CitizenController(CitizenService citizenService) {
        this.citizenService = citizenService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List registered citizens with pagination and search (Admin only)")
    public ResponseEntity<PageResponse<UserResponse>> getAll(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        return ResponseEntity.ok(citizenService.getAllCitizens(search, page, size, sortBy, sortDir));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get citizen/user profile by ID")
    public ResponseEntity<UserResponse> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(citizenService.getCitizenById(id, currentUser));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update citizen/user profile")
    public ResponseEntity<UserResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProfileRequest request,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(citizenService.updateCitizen(id, request, currentUser));
    }
}
