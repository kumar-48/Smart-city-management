package com.smartcity.app.dto;

import com.smartcity.app.entity.ComplaintCategory;
import com.smartcity.app.entity.ComplaintStatus;
import com.smartcity.app.entity.Priority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

public final class ComplaintDtos {
    private ComplaintDtos() {}

    public record CreateComplaintRequest(
            @NotBlank(message = "Title is required")
            @Size(min = 5, max = 180, message = "Title must be between 5 and 180 characters")
            String title,

            @NotBlank(message = "Description is required")
            @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
            String description,

            @NotNull(message = "Category is required")
            ComplaintCategory category,

            Priority priority,

            @NotBlank(message = "Location is required")
            @Size(min = 3, max = 255, message = "Location must be between 3 and 255 characters")
            String location,

            String imageUrl
    ) {}

    public record UpdateComplaintStatusRequest(
            @NotNull(message = "Status is required")
            ComplaintStatus status,

            @Size(max = 1000, message = "Comment must not exceed 1000 characters")
            String comment,

            Long departmentId,
            Long officerId
    ) {}

    public record ComplaintHistoryResponse(
            Long id,
            ComplaintStatus previousStatus,
            ComplaintStatus newStatus,
            String comment,
            String changedByName,
            String changedByRole,
            LocalDateTime createdAt
    ) {}

    public record ComplaintResponse(
            Long id,
            String trackingId,
            String title,
            String description,
            ComplaintCategory category,
            Priority priority,
            ComplaintStatus status,
            String location,
            String imageUrl,
            String resolutionComment,
            Long citizenId,
            String citizenName,
            String citizenEmail,
            Long departmentId,
            String departmentName,
            Long assignedOfficerId,
            String assignedOfficerName,
            String assignedOfficerDesignation,
            LocalDateTime resolvedAt,
            LocalDateTime createdAt,
            LocalDateTime updatedAt,
            List<ComplaintHistoryResponse> history
    ) {}

    public record PersonalComplaintStats(
            long total,
            long pending,
            long inProgress,
            long resolved,
            long rejected,
            List<ComplaintResponse> recentComplaints
    ) {}
}
