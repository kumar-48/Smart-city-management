package com.smartcity.app.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public final class DepartmentDtos {
    private DepartmentDtos() {}

    public record DepartmentRequest(
            @NotBlank(message = "Department name is required")
            @Size(min = 2, max = 120, message = "Department name must be between 2 and 120 characters")
            String name,

            @NotBlank(message = "Department code is required")
            @Size(min = 2, max = 20, message = "Department code must be between 2 and 20 characters")
            String code,

            @Size(max = 500, message = "Description must not exceed 500 characters")
            String description,

            @Email(message = "Contact email must be valid")
            String contactEmail,

            @Size(max = 20, message = "Contact phone is too long")
            String contactPhone,

            Boolean active
    ) {}

    public record DepartmentResponse(
            Long id,
            String name,
            String code,
            String description,
            String contactEmail,
            String contactPhone,
            boolean active,
            long officerCount,
            long totalComplaints,
            long pendingComplaints,
            long resolvedComplaints,
            double resolutionRate,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}
}
