package com.smartcity.app.service;

import com.smartcity.app.dto.OfficerDtos.*;
import com.smartcity.app.dto.PageResponse;

public interface OfficerService {
    OfficerResponse create(CreateOfficerRequest request);
    PageResponse<OfficerResponse> getAll(Long departmentId, String search, int page, int size);
    OfficerResponse getById(Long id);
    OfficerResponse update(Long id, UpdateOfficerRequest request);
    void delete(Long id);
}
