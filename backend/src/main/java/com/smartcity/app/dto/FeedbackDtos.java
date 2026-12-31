package com.smartcity.app.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public final class FeedbackDtos {
    private FeedbackDtos() {}

    public record CreateFeedbackRequest(
            Long complaintId,

            @NotNull(message = "Rating is required")
            @Min(value = 1, message = "Rating must be at least 1")
            @Max(value = 5, message = "Rating cannot exceed 5")
            Integer rating,

            @Size(max = 1500, message = "Comment must not exceed 1500 characters")
            String comment
    ) {}

    public record FeedbackResponse(
            Long id,
            Long citizenId,
            String citizenName,
            Long complaintId,
            String complaintTrackingId,
            String complaintTitle,
            Integer rating,
            String comment,
            LocalDateTime createdAt
    ) {}
}
