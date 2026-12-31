package com.smartcity.app.service;

import com.smartcity.app.dto.ComplaintDtos.*;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.entity.ComplaintCategory;
import com.smartcity.app.entity.ComplaintStatus;
import com.smartcity.app.security.CustomUserDetails;

public interface ComplaintService {
    ComplaintResponse create(CreateComplaintRequest request, CustomUserDetails currentUser);
    PageResponse<ComplaintResponse> getComplaints(
            ComplaintStatus status,
            ComplaintCategory category,
            Long departmentId,
            String search,
            int page,
            int size,
            String sortBy,
            String sortDir,
            CustomUserDetails currentUser
    );
    PageResponse<ComplaintResponse> getMyComplaints(
            ComplaintStatus status,
            String search,
            int page,
            int size,
            CustomUserDetails currentUser
    );
    ComplaintResponse getById(Long id, CustomUserDetails currentUser);
    ComplaintResponse trackByTrackingId(String trackingId, CustomUserDetails currentUser);
    ComplaintResponse updateStatus(Long id, UpdateComplaintStatusRequest request, CustomUserDetails currentUser);
    PersonalComplaintStats getMyStats(CustomUserDetails currentUser);
    void delete(Long id, CustomUserDetails currentUser);
}
