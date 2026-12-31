package com.smartcity.app.controller;

import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.dto.ServiceRequestDtos.*;
import com.smartcity.app.entity.ServiceRequestStatus;
import com.smartcity.app.entity.ServiceType;
import com.smartcity.app.security.CustomUserDetails;
import com.smartcity.app.service.ServiceRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/service-requests")
@Tag(name = "Service Requests", description = "Municipal service request workflows")
public class ServiceRequestController {

    private final ServiceRequestService serviceRequestService;

    public ServiceRequestController(ServiceRequestService serviceRequestService) {
        this.serviceRequestService = serviceRequestService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CITIZEN', 'ADMIN')")
    @Operation(summary = "Submit a new municipal service request")
    public ResponseEntity<ServiceRequestResponse> create(
            @Valid @RequestBody CreateServiceRequest request,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(serviceRequestService.create(request, currentUser));
    }

    @GetMapping
    @Operation(summary = "List service requests scoped to user role")
    public ResponseEntity<PageResponse<ServiceRequestResponse>> getAll(
            @RequestParam(required = false) ServiceRequestStatus status,
            @RequestParam(required = false) ServiceType serviceType,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(serviceRequestService.getAll(status, serviceType, search, page, size, currentUser));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'DEPARTMENT_OFFICER')")
    @Operation(summary = "Update service request status (Admin or Officer)")
    public ResponseEntity<ServiceRequestResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateServiceRequestStatus request,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(serviceRequestService.updateStatus(id, request, currentUser));
    }
}
