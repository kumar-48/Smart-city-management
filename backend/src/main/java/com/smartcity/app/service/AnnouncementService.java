package com.smartcity.app.service;

import com.smartcity.app.dto.AnnouncementDtos.*;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.security.CustomUserDetails;

public interface AnnouncementService {
    AnnouncementResponse create(AnnouncementRequest request, CustomUserDetails currentUser);
    PageResponse<AnnouncementResponse> getAll(boolean activeOnly, String category, int page, int size);
    AnnouncementResponse update(Long id, AnnouncementRequest request);
    void delete(Long id);
}
