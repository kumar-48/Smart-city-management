package com.smartcity.app.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public final class OfficerDtos {
    private OfficerDtos() {}

    public record CreateOfficerRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 120)
            String fullName,

            @NotBlank(message = "Email is required")
            @Email(message = "Valid email is required")
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 6, max = 100)
            String password,

            @Size(max = 20)
            String phone,

            @Size(max = 255)
            String address,

            @NotNull(message = "Department is required")
            Long departmentId,

            @NotBlank(message = "Employee code is required")
            @Size(max = 40)
            String employeeCode,

            @NotBlank(message = "Designation is required")
            @Size(max = 120)
            String designation
    ) {}

    public record UpdateOfficerRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 120)
            String fullName,

            @Size(max = 20)
            String phone,

            @Size(max = 255)
            String address,

            @NotNull(message = "Department is required")
            Long departmentId,

            @NotBlank(message = "Designation is required")
            @Size(max = 120)
            String designation,

            Boolean active
    ) {}

    public record OfficerResponse(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            String address,
            Long departmentId,
            String departmentName,
            String departmentCode,
            String employeeCode,
            String designation,
            boolean active,
            long assignedComplaints,
            long resolvedComplaints,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}
}
