package com.smartcity.app.controller;

import com.smartcity.app.dto.FeedbackDtos.*;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.security.CustomUserDetails;
import com.smartcity.app.service.FeedbackService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/feedback")
@Tag(name = "Feedback", description = "Citizen feedback and satisfaction ratings")
public class FeedbackController {

    private final FeedbackService feedbackService;

    public FeedbackController(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CITIZEN', 'ADMIN')")
    @Operation(summary = "Submit feedback rating and comment")
    public ResponseEntity<FeedbackResponse> create(
            @Valid @RequestBody CreateFeedbackRequest request,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(feedbackService.create(request, currentUser));
    }

    @GetMapping
    @Operation(summary = "List feedback (Admin/Officer see all, Citizens see their own)")
    public ResponseEntity<PageResponse<FeedbackResponse>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(feedbackService.getAll(page, size, currentUser));
    }
}
