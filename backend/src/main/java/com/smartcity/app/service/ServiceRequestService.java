package com.smartcity.app.service;

import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.dto.ServiceRequestDtos.*;
import com.smartcity.app.entity.ServiceRequestStatus;
import com.smartcity.app.entity.ServiceType;
import com.smartcity.app.security.CustomUserDetails;

public interface ServiceRequestService {
    ServiceRequestResponse create(CreateServiceRequest request, CustomUserDetails currentUser);
    PageResponse<ServiceRequestResponse> getAll(
            ServiceRequestStatus status,
            ServiceType serviceType,
            String search,
            int page,
            int size,
            CustomUserDetails currentUser
    );
    ServiceRequestResponse updateStatus(Long id, UpdateServiceRequestStatus request, CustomUserDetails currentUser);
}
