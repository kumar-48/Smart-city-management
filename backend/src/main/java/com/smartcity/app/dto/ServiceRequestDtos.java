package com.smartcity.app.dto;

import com.smartcity.app.entity.ServiceRequestStatus;
import com.smartcity.app.entity.ServiceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public final class ServiceRequestDtos {
    private ServiceRequestDtos() {}

    public record CreateServiceRequest(
            @NotNull(message = "Service type is required")
            ServiceType serviceType,

            @NotBlank(message = "Title is required")
            @Size(min = 5, max = 180)
            String title,

            @NotBlank(message = "Description is required")
            @Size(min = 10, max = 2000)
            String description,

            @NotBlank(message = "Address is required")
            @Size(min = 5, max = 255)
            String address
    ) {}

    public record UpdateServiceRequestStatus(
            @NotNull(message = "Status is required")
            ServiceRequestStatus status,

            @Size(max = 1000)
            String adminNotes,

            Long departmentId,
            Long officerId
    ) {}

    public record ServiceRequestResponse(
            Long id,
            String requestNumber,
            ServiceType serviceType,
            String title,
            String description,
            String address,
            ServiceRequestStatus status,
            String adminNotes,
            Long citizenId,
            String citizenName,
            String citizenEmail,
            Long departmentId,
            String departmentName,
            Long assignedOfficerId,
            String assignedOfficerName,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}
}
