package com.smartcity.app.controller;

import com.smartcity.app.dto.ComplaintDtos.*;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.entity.ComplaintCategory;
import com.smartcity.app.entity.ComplaintStatus;
import com.smartcity.app.security.CustomUserDetails;
import com.smartcity.app.service.ComplaintService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/complaints")
@Tag(name = "Complaints", description = "Citizen complaint submission, tracking, assignment, and resolution")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CITIZEN', 'ADMIN')")
    @Operation(summary = "Submit a new complaint")
    public ResponseEntity<ComplaintResponse> create(
            @Valid @RequestBody CreateComplaintRequest request,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(complaintService.create(request, currentUser));
    }

    @GetMapping
    @Operation(summary = "List complaints filtered by role, status, category, department, and search query")
    public ResponseEntity<PageResponse<ComplaintResponse>> getAll(
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) ComplaintCategory category,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(complaintService.getComplaints(
                status, category, departmentId, search, page, size, sortBy, sortDir, currentUser));
    }

    @GetMapping("/my")
    @Operation(summary = "List current citizen's submitted complaints or officer's assigned complaints")
    public ResponseEntity<PageResponse<ComplaintResponse>> getMy(
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(complaintService.getMyComplaints(status, search, page, size, currentUser));
    }

    @GetMapping("/my/stats")
    @Operation(summary = "Get aggregate complaint counts and recent items for current citizen or officer")
    public ResponseEntity<PersonalComplaintStats> getMyStats(
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(complaintService.getMyStats(currentUser));
    }

    @GetMapping("/track/{trackingId}")
    @Operation(summary = "Track complaint details by tracking ID (e.g. CMP-2026-XXXXXX)")
    public ResponseEntity<ComplaintResponse> track(
            @PathVariable String trackingId,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(complaintService.trackByTrackingId(trackingId, currentUser));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get complaint details and status history by ID")
    public ResponseEntity<ComplaintResponse> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(complaintService.getById(id, currentUser));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'DEPARTMENT_OFFICER')")
    @Operation(summary = "Update complaint status, assign officer (Admin), and add resolution comment")
    public ResponseEntity<ComplaintResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateComplaintStatusRequest request,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(complaintService.updateStatus(id, request, currentUser));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a complaint (Admin or owner if still SUBMITTED)")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        complaintService.delete(id, currentUser);
        return ResponseEntity.noContent().build();
    }
}
