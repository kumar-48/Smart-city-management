package com.smartcity.app.dto;

import com.smartcity.app.entity.Priority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public final class AnnouncementDtos {
    private AnnouncementDtos() {}

    public record AnnouncementRequest(
            @NotBlank(message = "Title is required")
            @Size(min = 4, max = 200)
            String title,

            @NotBlank(message = "Content is required")
            @Size(min = 10, max = 4000)
            String content,

            @Size(max = 80)
            String category,

            Priority priority,

            Boolean active,

            LocalDateTime expiresAt
    ) {}

    public record AnnouncementResponse(
            Long id,
            String title,
            String content,
            String category,
            Priority priority,
            boolean active,
            String publishedByName,
            LocalDateTime expiresAt,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}
}
